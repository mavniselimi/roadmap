#!/usr/bin/env python3
"""Build modular DAG JSON files from the roadmap markdown source.

Optionally merges a second markdown file that contains BIL/MAK discipline
weights for every node, then emits enriched JSON consumed by the HTML viewer.
"""
from __future__ import annotations

import argparse
import json
import re
from collections import defaultdict, deque
from pathlib import Path

ID_RE = re.compile(r"N8-\d{3}")
LAYER_RE = re.compile(r"### Katman (\d+)")
OWNER_ICON_TO_KIND = {"🖥️": "software", "⚙️": "mechanical", "🤝": "shared"}
OWNER_KIND_TO_TR = {"software": "Bilgisayar", "mechanical": "Makine", "shared": "Ortak"}


def parse_markdown(path: Path):
    lines = path.read_text(encoding="utf-8").splitlines()
    try:
        start = next(i for i, line in enumerate(lines) if line.startswith("## 4."))
    except StopIteration as exc:
        raise ValueError("'## 4.' ile başlayan 17 katman bölümü bulunamadı") from exc

    nodes = {}
    layer = None
    for line in lines[start + 1 :]:
        m = LAYER_RE.match(line)
        if m:
            layer = int(m.group(1))
            continue
        if layer is None or not line.startswith("| **N8-"):
            continue

        parts = [part.strip() for part in line.strip().strip("|").split("|")]
        if len(parts) != 7:
            raise ValueError(f"Beklenmeyen tablo satırı: {line}")

        node_id = parts[0].replace("*", "").strip()
        title = parts[1]
        prerequisites = ID_RE.findall(parts[4])
        nodes[node_id] = {
            "id": node_id,
            "title": title,
            "titleTruncatedInSource": "…" in title or "..." in title,
            "priority": parts[2],
            "status": parts[3],
            "layer": layer,
            "leverage": int(parts[6]),
            "prerequisites": prerequisites,
        }

    full_title_overrides = {
        "N8-037": "Duplicate point/segment ve zero edge temizliği",
        "N8-045": "Canonical origin ve translation normalizasyonu",
    }
    for node_id, title in full_title_overrides.items():
        if node_id in nodes:
            nodes[node_id]["title"] = title
            nodes[node_id]["titleTruncatedInSource"] = False

    if len(nodes) != 386:
        raise ValueError(f"386 node bekleniyordu, {len(nodes)} bulundu")
    return nodes


def parse_discipline_markdown(path: Path):
    lines = path.read_text(encoding="utf-8").splitlines()
    try:
        start = next(i for i, line in enumerate(lines) if line.startswith("## 5."))
    except StopIteration as exc:
        raise ValueError("Disiplin dosyasında '## 5.' ile başlayan tam tablo bölümü bulunamadı") from exc

    layer = None
    rows = {}
    layer_summary = {}
    layer_header_re = re.compile(r"### Katman (\d+) — .*? ·\s+(\d+) BIL-gün / (\d+) MAK-gün")
    for line in lines[start + 1 :]:
        m = layer_header_re.match(line)
        if m:
            layer = int(m.group(1))
            layer_summary[layer] = {"bilDays": int(m.group(2)), "makDays": int(m.group(3))}
            continue
        if layer is None or not line.startswith("| **N8-"):
            continue
        parts = [part.strip() for part in line.strip().strip("|").split("|")]
        if len(parts) != 9:
            raise ValueError(f"Beklenmeyen disiplin tablo satırı: {line}")
        node_id = parts[0].replace("*", "").strip()
        owner_icon = parts[6]
        bil = float(parts[4])
        mak = float(parts[5])
        rows[node_id] = {
            "id": node_id,
            "layer": layer,
            "priority": parts[2],
            "status": parts[3],
            "bilWeight": bil,
            "makWeight": mak,
            "ownerIcon": owner_icon,
            "ownerKind": OWNER_ICON_TO_KIND.get(owner_icon, "shared"),
            "ownerLabel": OWNER_KIND_TO_TR.get(OWNER_ICON_TO_KIND.get(owner_icon, "shared"), "Ortak"),
        }

    if len(rows) != 386:
        raise ValueError(f"Disiplin dosyasında 386 satır bekleniyordu, {len(rows)} bulundu")
    return {"nodes": rows, "layerSummary": layer_summary}


def enrich_with_discipline(nodes, discipline):
    if not discipline:
        return None

    for node_id, node in nodes.items():
        d = discipline["nodes"].get(node_id)
        if not d:
            raise ValueError(f"Disiplin ağırlığı eksik: {node_id}")
        if d["priority"] != node["priority"] or d["status"] != node["status"]:
            raise ValueError(f"Disiplin dosyası ile roadmap uyuşmuyor: {node_id}")
        if d["layer"] != node["layer"]:
            raise ValueError(f"Katman uyuşmazlığı: {node_id}")
        node.update({
            "bilWeight": d["bilWeight"],
            "makWeight": d["makWeight"],
            "disciplineOwnerIcon": d["ownerIcon"],
            "disciplineOwner": d["ownerKind"],
            "disciplineOwnerLabel": d["ownerLabel"],
        })

    counts = {"software": 0, "mechanical": 0, "shared": 0}
    bil_total = mak_total = 0.0
    for node in nodes.values():
        counts[node["disciplineOwner"]] += 1
        bil_total += node["bilWeight"]
        mak_total += node["makWeight"]

    return {
        "sourceIncluded": True,
        "ownerCounts": counts,
        "nodeWeightTotals": {"bil": round(bil_total, 2), "mak": round(mak_total, 2)},
        "layerWorkload": discipline["layerSummary"],
        "legend": {
            "software": {"label": "Bilgisayarcı ağırlıklı", "color": "#2f6bff"},
            "shared": {"label": "Ortak", "color": "#8b5cf6"},
            "mechanical": {"label": "Makineci ağırlıklı", "color": "#e45757"},
        },
    }


def build_graph(nodes, discipline_metadata=None):
    adj = defaultdict(list)
    indegree = {node_id: 0 for node_id in nodes}
    edges = []

    for target, node in nodes.items():
        for source in node["prerequisites"]:
            if source not in nodes:
                raise ValueError(f"Eksik prerequisite node: {source} -> {target}")
            adj[source].append(target)
            indegree[target] += 1
            edges.append({"source": source, "target": target})

    for source in adj:
        adj[source].sort(key=lambda n: (nodes[n]["layer"], n))

    q = deque(sorted((n for n, d in indegree.items() if d == 0), key=lambda n: (nodes[n]["layer"], n)))
    topo = []
    indegree_work = dict(indegree)
    while q:
        u = q.popleft()
        topo.append(u)
        for v in adj[u]:
            indegree_work[v] -= 1
            if indegree_work[v] == 0:
                q.append(v)

    if len(topo) != len(nodes):
        raise ValueError("Grafikte cycle var")

    layer_violations = [
        (edge["source"], edge["target"])
        for edge in edges
        if nodes[edge["source"]]["layer"] >= nodes[edge["target"]]["layer"]
    ]
    if layer_violations:
        raise ValueError(f"Katman ihlali bulundu: {layer_violations[:5]}")

    roots = [n for n in topo if not nodes[n]["prerequisites"]]
    leaves = [n for n in topo if not adj[n]]

    leverage_matches = True
    for node_id in nodes:
        nodes[node_id]["unlocks"] = list(adj[node_id])
        seen = set()
        stack = list(adj[node_id])
        while stack:
            cur = stack.pop()
            if cur in seen:
                continue
            seen.add(cur)
            stack.extend(adj[cur])
        nodes[node_id]["computedDescendantCount"] = len(seen)
        nodes[node_id]["leverageVerified"] = len(seen) == nodes[node_id]["leverage"]
        leverage_matches &= nodes[node_id]["leverageVerified"]

    root_path_count = {n: 0 for n in topo}
    for root in roots:
        root_path_count[root] = 1
    for u in topo:
        for v in adj[u]:
            root_path_count[v] += root_path_count[u]

    leaf_path_count = {n: 0 for n in topo}
    for leaf in leaves:
        leaf_path_count[leaf] = 1
    for u in reversed(topo):
        if adj[u]:
            leaf_path_count[u] = sum(leaf_path_count[v] for v in adj[u])

    for node_id in nodes:
        nodes[node_id]["rootToNodePathCount"] = root_path_count[node_id]
        nodes[node_id]["nodeToLeafPathCount"] = leaf_path_count[node_id]

    best = {n: 1 for n in topo}
    parent = {n: None for n in topo}
    for u in topo:
        for v in adj[u]:
            candidate = best[u] + 1
            if candidate > best[v]:
                best[v] = candidate
                parent[v] = u
    end = max(topo, key=lambda n: best[n])
    critical = []
    while end is not None:
        critical.append(end)
        end = parent[end]
    critical.reverse()

    maximal_paths = []
    def dfs(u, path):
        path.append(u)
        if not adj[u]:
            maximal_paths.append(path.copy())
        else:
            for v in adj[u]:
                dfs(v, path)
        path.pop()
    for root in roots:
        dfs(root, [])

    paths_ending = {}
    all_directed_paths = []
    for v in topo:
        cur = [[v]]
        for pred in nodes[v]["prerequisites"]:
            cur.extend(path + [v] for path in paths_ending[pred])
        paths_ending[v] = cur
        all_directed_paths.extend(path for path in cur if len(path) >= 2)

    metadata = {
        "nodeCount": len(nodes),
        "edgeCount": len(edges),
        "layerCount": len({nodes[n]["layer"] for n in nodes}),
        "rootCount": len(roots),
        "leafCount": len(leaves),
        "maximalRootToLeafPathCount": len(maximal_paths),
        "allDirectedPathCount": len(all_directed_paths),
        "criticalPathNodeCount": len(critical),
        "acyclic": True,
        "layerOrderValid": True,
        "leverageVerifiedForAllNodes": leverage_matches,
    }
    if discipline_metadata:
        metadata["discipline"] = discipline_metadata

    graph = {
        "schemaVersion": 2,
        "metadata": metadata,
        "roots": roots,
        "leaves": leaves,
        "topologicalOrder": topo,
        "criticalPath": critical,
        "nodes": [nodes[n] for n in topo],
        "edges": edges,
    }
    paths = {
        "schemaVersion": 1,
        "metadata": {
            "maximalRootToLeafPathCount": len(maximal_paths),
            "allDirectedPathCount": len(all_directed_paths),
            "definition": {
                "maximalRootToLeafPaths": "Root node'dan leaf node'a kadar uzanan ve daha fazla genişletilemeyen tam zincirler.",
                "allDirectedPaths": "Grafikteki her olası yönlü dependency zinciri; en az 2 node içerir. Root/leaf olma şartı yoktur.",
            },
        },
        "maximalRootToLeafPaths": maximal_paths,
        "allDirectedPaths": all_directed_paths,
    }
    return graph, paths


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("source", type=Path)
    parser.add_argument("--discipline-source", type=Path, default=None)
    parser.add_argument("--out-dir", type=Path, default=Path("data"))
    args = parser.parse_args()

    nodes = parse_markdown(args.source)
    discipline_metadata = None
    if args.discipline_source:
        discipline = parse_discipline_markdown(args.discipline_source)
        discipline_metadata = enrich_with_discipline(nodes, discipline)
    graph, paths = build_graph(nodes, discipline_metadata)
    args.out_dir.mkdir(parents=True, exist_ok=True)
    (args.out_dir / "roadmap.json").write_text(json.dumps(graph, ensure_ascii=False, indent=2), encoding="utf-8")
    (args.out_dir / "paths.json").write_text(json.dumps(paths, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

    print(json.dumps(graph["metadata"], ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

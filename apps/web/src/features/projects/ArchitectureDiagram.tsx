import { useMemo } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';

interface ParsedNode {
  id: string;
  label: string;
  isDb: boolean;
}

function parseNodeToken(raw: string): ParsedNode | null {
  const token = raw.trim();
  const dbMatch = token.match(/^([A-Za-z0-9_-]+)\s*\[\((.+)\)\]$/);
  if (dbMatch) return { id: dbMatch[1], label: dbMatch[2].trim(), isDb: true };
  const rectMatch = token.match(/^([A-Za-z0-9_-]+)\s*\[(.+)\]$/);
  if (rectMatch) return { id: rectMatch[1], label: rectMatch[2].trim(), isDb: false };
  const roundMatch = token.match(/^([A-Za-z0-9_-]+)\s*\((.+)\)$/);
  if (roundMatch) return { id: roundMatch[1], label: roundMatch[2].trim(), isDb: false };
  const idMatch = token.match(/^([A-Za-z0-9_-]+)$/);
  if (idMatch) return { id: idMatch[1], label: idMatch[1], isDb: false };
  return null;
}

function parseFlowchart(source: string) {
  const nodeMap = new Map<string, ParsedNode>();
  const edges: { from: string; to: string }[] = [];
  const lines = source
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('flowchart') && !l.startsWith('graph'));

  for (const line of lines) {
    const parts = line.split(/-->|->/);
    for (let i = 0; i < parts.length - 1; i++) {
      const from = parseNodeToken(parts[i]);
      const to = parseNodeToken(parts[i + 1]);
      if (!from || !to) continue;
      if (!nodeMap.has(from.id) || nodeMap.get(from.id)!.label === from.id) nodeMap.set(from.id, from);
      if (!nodeMap.has(to.id) || nodeMap.get(to.id)!.label === to.id) nodeMap.set(to.id, to);
      edges.push({ from: from.id, to: to.id });
    }
  }
  return { nodes: Array.from(nodeMap.values()), edges };
}

export function ArchitectureDiagram({ mermaid }: { mermaid: string }) {
  const { nodes, edges, layers } = useMemo(() => {
    const parsed = parseFlowchart(mermaid);
    const inDegree = new Map<string, number>();
    const outgoing = new Map<string, string[]>();
    parsed.nodes.forEach((n) => {
      inDegree.set(n.id, 0);
      outgoing.set(n.id, []);
    });
    parsed.edges.forEach((e) => {
      inDegree.set(e.to, (inDegree.get(e.to) || 0) + 1);
      outgoing.get(e.from)?.push(e.to);
    });

    const depth = new Map<string, number>();
    const queue = parsed.nodes.filter((n) => (inDegree.get(n.id) || 0) === 0).map((n) => n.id);
    queue.forEach((id) => depth.set(id, 0));

    let guard = 0;
    while (queue.length > 0 && guard < 100) {
      guard++;
      const cur = queue.shift()!;
      const next = (depth.get(cur) || 0) + 1;
      for (const nxt of outgoing.get(cur) || []) {
        if (!depth.has(nxt) || (depth.get(nxt) || 0) < next) {
          depth.set(nxt, next);
          queue.push(nxt);
        }
      }
    }

    const grouped = new Map<number, ParsedNode[]>();
    for (const node of parsed.nodes) {
      const d = depth.get(node.id) ?? 0;
      const list = grouped.get(d) || [];
      list.push(node);
      grouped.set(d, list);
    }
    return {
      nodes: parsed.nodes,
      edges: parsed.edges,
      layers: Array.from(grouped.entries()).sort((a, b) => a[0] - b[0]).map(([, l]) => l),
    };
  }, [mermaid]);

  if (nodes.length === 0) return null;

  return (
    <div className="rounded-xl border border-line bg-subtle/60 p-4">
      <div className="hidden items-center justify-center gap-3 overflow-x-auto sm:flex">
        {layers.map((layerNodes, idx) => (
          <div key={idx} className="flex shrink-0 items-center gap-3">
            <div className="flex flex-col gap-2">
              {layerNodes.map((n) => (
                <div
                  key={n.id}
                  className={`flex items-center justify-center gap-2 border px-3 py-2 text-xs font-medium ${
                    n.isDb ? 'rounded-2xl border-accent/40 bg-accent/10 text-ink' : 'rounded-lg border-line bg-surface text-ink'
                  }`}
                >
                  {n.isDb && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />}
                  <span className="whitespace-nowrap">{n.label}</span>
                </div>
              ))}
            </div>
            {idx < layers.length - 1 && (
              <div className="flex items-center text-faint">
                <span className="h-px w-4 bg-line" />
                <ArrowRight className="-ml-1 h-3.5 w-3.5" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-2 sm:hidden">
        {layers.map((layerNodes, idx) => (
          <div key={idx} className="flex w-full flex-col items-center gap-2">
            <div className="flex flex-wrap justify-center gap-2">
              {layerNodes.map((n) => (
                <div
                  key={n.id}
                  className={`flex items-center gap-1.5 border px-3 py-1.5 text-xs font-medium ${
                    n.isDb ? 'rounded-2xl border-accent/40 bg-accent/10 text-ink' : 'rounded-lg border-line bg-surface text-ink'
                  }`}
                >
                  {n.isDb && <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />}
                  <span>{n.label}</span>
                </div>
              ))}
            </div>
            {idx < layers.length - 1 && <ArrowDown className="h-3.5 w-3.5 text-faint" />}
          </div>
        ))}
      </div>

      {edges.length > 0 && (
        <div className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 border-t border-line/70 pt-2 font-mono text-[10px] text-faint">
          {edges.map((e, i) => (
            <span key={i}>
              {nodes.find((n) => n.id === e.from)?.label || e.from} → {nodes.find((n) => n.id === e.to)?.label || e.to}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

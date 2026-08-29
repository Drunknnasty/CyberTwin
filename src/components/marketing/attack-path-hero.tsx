"use client";

import { motion } from "framer-motion";

const nodes = [
  { id: "n1", x: 60, y: 190, label: "Workstation", sub: "internet-facing" },
  { id: "n2", x: 230, y: 90, label: "Identity Provider", sub: "T1078" },
  { id: "n3", x: 230, y: 290, label: "File Server", sub: "T1021" },
  { id: "n4", x: 420, y: 190, label: "Finance DB", sub: "critical asset" },
];

const path = [
  { from: "n1", to: "n2" },
  { from: "n2", to: "n4" },
];
const dimEdges = [{ from: "n1", to: "n3" }];

function nodeById(id: string) {
  return nodes.find((n) => n.id === id)!;
}

export function AttackPathHero() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <svg viewBox="0 0 480 380" className="w-full" role="img" aria-label="Simulated attack path from a workstation to a finance database via the identity provider">
        {dimEdges.map((e, i) => {
          const a = nodeById(e.from);
          const b = nodeById(e.to);
          return (
            <line
              key={`dim-${i}`}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke="rgba(255,255,255,0.08)"
              strokeWidth={1.5}
            />
          );
        })}

        {path.map((e, i) => {
          const a = nodeById(e.from);
          const b = nodeById(e.to);
          return (
            <motion.line
              key={`path-${i}`}
              x1={a.x} y1={a.y} x2={b.x} y2={b.y}
              stroke="#3DE0FF"
              strokeWidth={2}
              strokeDasharray="6 4"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.9, delay: 0.4 + i * 0.5, ease: "easeInOut" }}
            />
          );
        })}

        <motion.circle
          r={5}
          fill="#7CF0FF"
          initial={{ offsetDistance: "0%", opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <animateMotion
            dur="2.6s"
            begin="0.5s"
            repeatCount="indefinite"
            path={`M${nodeById("n1").x},${nodeById("n1").y} L${nodeById("n2").x},${nodeById("n2").y} L${nodeById("n4").x},${nodeById("n4").y}`}
          />
        </motion.circle>

        {nodes.map((n, i) => {
          const isTarget = n.id === "n4";
          const isEntry = n.id === "n1";
          return (
            <motion.g
              key={n.id}
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, delay: 0.1 + i * 0.12 }}
            >
              <circle
                cx={n.x}
                cy={n.y}
                r={isTarget ? 15 : 12}
                fill={isTarget ? "rgba(255,59,92,0.12)" : "rgba(61,224,255,0.1)"}
                stroke={isTarget ? "#FF3B5C" : isEntry ? "#3DE0FF" : "rgba(255,255,255,0.25)"}
                strokeWidth={1.5}
              />
              <text
                x={n.x}
                y={n.y + 32}
                textAnchor="middle"
                className="fill-white/80"
                style={{ fontSize: 11, fontFamily: "var(--font-body)" }}
              >
                {n.label}
              </text>
              <text
                x={n.x}
                y={n.y + 46}
                textAnchor="middle"
                className="fill-neon/70"
                style={{ fontSize: 9, fontFamily: "var(--font-mono)" }}
              >
                {n.sub}
              </text>
            </motion.g>
          );
        })}
      </svg>
    </div>
  );
}

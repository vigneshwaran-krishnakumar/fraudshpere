"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import type { NetworkNode, NetworkEdge } from "@/lib/store"

interface NodePosition {
  id: string
  x: number
  y: number
  vx: number
  vy: number
  riskScore: number
  isSuspicious: boolean
  totalTransfers: number
}

export function NetworkGraph({
  nodes,
  edges,
}: {
  nodes: NetworkNode[]
  edges: NetworkEdge[]
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [tooltip, setTooltip] = useState<{
    x: number
    y: number
    node: NetworkNode
  } | null>(null)
  const nodesRef = useRef<NodePosition[]>([])
  const animationRef = useRef<number | null>(null)

  const initPositions = useCallback(() => {
    const width = containerRef.current?.clientWidth || 800
    const height = 500
    const cx = width / 2
    const cy = height / 2

    nodesRef.current = nodes.map((n, i) => {
      const angle = (i / nodes.length) * Math.PI * 2
      const radius = 120 + Math.random() * 80
      return {
        id: n.id,
        x: cx + Math.cos(angle) * radius + (Math.random() - 0.5) * 60,
        y: cy + Math.sin(angle) * radius + (Math.random() - 0.5) * 60,
        vx: 0,
        vy: 0,
        riskScore: n.riskScore,
        isSuspicious: n.isSuspicious,
        totalTransfers: n.totalTransfers,
      }
    })
  }, [nodes])

  const simulate = useCallback(() => {
    const positions = nodesRef.current
    const width = containerRef.current?.clientWidth || 800
    const height = 500

    // Simple force simulation
    for (let iter = 0; iter < 3; iter++) {
      // Repulsion between all nodes
      for (let i = 0; i < positions.length; i++) {
        for (let j = i + 1; j < positions.length; j++) {
          const dx = positions[j].x - positions[i].x
          const dy = positions[j].y - positions[i].y
          const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1)
          const force = 2000 / (dist * dist)
          const fx = (dx / dist) * force
          const fy = (dy / dist) * force
          positions[i].vx -= fx
          positions[i].vy -= fy
          positions[j].vx += fx
          positions[j].vy += fy
        }
      }

      // Attraction along edges
      edges.forEach((edge) => {
        const source = positions.find((n) => n.id === edge.source)
        const target = positions.find((n) => n.id === edge.target)
        if (!source || !target) return
        const dx = target.x - source.x
        const dy = target.y - source.y
        const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1)
        const force = (dist - 150) * 0.005
        const fx = (dx / dist) * force
        const fy = (dy / dist) * force
        source.vx += fx
        source.vy += fy
        target.vx -= fx
        target.vy -= fy
      })

      // Center gravity
      positions.forEach((n) => {
        n.vx += (width / 2 - n.x) * 0.001
        n.vy += (height / 2 - n.y) * 0.001
        n.vx *= 0.85
        n.vy *= 0.85
        n.x += n.vx
        n.y += n.vy
        n.x = Math.max(30, Math.min(width - 30, n.x))
        n.y = Math.max(30, Math.min(height - 30, n.y))
      })
    }
  }, [edges])

  const draw = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const width = containerRef.current?.clientWidth || 800
    const height = 500
    canvas.width = width * 2
    canvas.height = height * 2
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.scale(2, 2)

    ctx.clearRect(0, 0, width, height)

    const positions = nodesRef.current

    // Draw edges
    edges.forEach((edge) => {
      const source = positions.find((n) => n.id === edge.source)
      const target = positions.find((n) => n.id === edge.target)
      if (!source || !target) return

      ctx.beginPath()
      ctx.moveTo(source.x, source.y)
      ctx.lineTo(target.x, target.y)
      const isSuspiciousEdge = source.isSuspicious || target.isSuspicious
      ctx.strokeStyle = isSuspiciousEdge
        ? "rgba(220, 60, 60, 0.3)"
        : "rgba(100, 130, 200, 0.15)"
      ctx.lineWidth = Math.min(3, 0.5 + edge.count * 0.5)
      ctx.stroke()

      // Arrow
      const angle = Math.atan2(target.y - source.y, target.x - source.x)
      const midX = (source.x + target.x) / 2
      const midY = (source.y + target.y) / 2
      ctx.beginPath()
      ctx.moveTo(midX + Math.cos(angle) * 6, midY + Math.sin(angle) * 6)
      ctx.lineTo(
        midX - Math.cos(angle - 0.4) * 5,
        midY - Math.sin(angle - 0.4) * 5
      )
      ctx.lineTo(
        midX - Math.cos(angle + 0.4) * 5,
        midY - Math.sin(angle + 0.4) * 5
      )
      ctx.closePath()
      ctx.fillStyle = isSuspiciousEdge
        ? "rgba(220, 60, 60, 0.4)"
        : "rgba(100, 130, 200, 0.25)"
      ctx.fill()
    })

    // Draw nodes
    positions.forEach((node) => {
      const radius = 6 + node.totalTransfers * 0.8
      const color = node.isSuspicious
        ? "rgb(220, 60, 60)"
        : node.riskScore >= 25
        ? "rgb(220, 170, 50)"
        : "rgb(70, 130, 220)"

      // Glow
      if (node.isSuspicious) {
        ctx.beginPath()
        ctx.arc(node.x, node.y, radius + 8, 0, Math.PI * 2)
        ctx.fillStyle = "rgba(220, 60, 60, 0.12)"
        ctx.fill()
      }

      ctx.beginPath()
      ctx.arc(node.x, node.y, radius, 0, Math.PI * 2)
      ctx.fillStyle = color
      ctx.fill()
      ctx.strokeStyle = "rgba(255, 255, 255, 0.2)"
      ctx.lineWidth = 1
      ctx.stroke()

      // Label
      ctx.font = "9px 'Geist Mono', monospace"
      ctx.fillStyle = "rgba(200, 210, 230, 0.8)"
      ctx.textAlign = "center"
      ctx.fillText(node.id, node.x, node.y + radius + 12)
    })

    simulate()
    animationRef.current = requestAnimationFrame(draw)
  }, [edges, simulate])

  useEffect(() => {
    if (nodes.length === 0) return
    initPositions()
    draw()
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [nodes, initPositions, draw])

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return
    const rect = canvas.getBoundingClientRect()
    const mx = e.clientX - rect.left
    const my = e.clientY - rect.top

    const hovered = nodesRef.current.find((n) => {
      const dist = Math.sqrt((n.x - mx) ** 2 + (n.y - my) ** 2)
      return dist < 14
    })

    if (hovered) {
      const original = nodes.find((n) => n.id === hovered.id)
      if (original) {
        setTooltip({ x: hovered.x, y: hovered.y, node: original })
      }
    } else {
      setTooltip(null)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <canvas
        ref={canvasRef}
        className="h-[500px] w-full cursor-crosshair rounded-lg bg-background"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setTooltip(null)}
      />
      {tooltip && (
        <div
          className="pointer-events-none absolute z-50 rounded-lg border border-border bg-card px-3 py-2 shadow-lg"
          style={{
            left: tooltip.x + 16,
            top: tooltip.y - 10,
          }}
        >
          <div className="font-mono text-xs font-semibold text-foreground">{tooltip.node.id}</div>
          <div className="mt-1 flex flex-col gap-0.5 text-[10px] text-muted-foreground">
            <span>Risk Score: <span className={tooltip.node.isSuspicious ? "text-destructive font-medium" : "text-foreground"}>{tooltip.node.riskScore}</span></span>
            <span>Transfers: {tooltip.node.totalTransfers}</span>
            <span>Status: <span className={tooltip.node.isSuspicious ? "text-destructive font-medium" : "text-success font-medium"}>{tooltip.node.isSuspicious ? "Suspicious" : "Normal"}</span></span>
          </div>
        </div>
      )}
    </div>
  )
}

'use client'

// Magic UI — FlickeringGrid (https://magicui.design/r/flickering-grid.json)
// converted tsx -> jsx, EXTENDED with a `text` prop so the flickering pixels
// spell out a word (e.g. "publio"). Non-text cells flicker faintly as a backdrop.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export const FlickeringGrid = ({
  squareSize = 4,
  gridGap = 6,
  flickerChance = 0.3,
  color = 'rgb(0, 0, 0)',
  width,
  height,
  className,
  maxOpacity = 0.3,
  text,
  fontWeight = 800,
  bgOpacityFactor = 0.16, // faint backdrop for non-text cells when `text` is set
  ...props
}) => {
  const canvasRef = useRef(null)
  const containerRef = useRef(null)
  const [isInView, setIsInView] = useState(false)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })

  const memoizedColor = useMemo(() => {
    const toRGBA = (color) => {
      if (typeof window === 'undefined') return 'rgba(0, 0, 0,'
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1
      const ctx = canvas.getContext('2d')
      if (!ctx) return 'rgba(255, 0, 0,'
      ctx.fillStyle = color
      ctx.fillRect(0, 0, 1, 1)
      const [r, g, b] = Array.from(ctx.getImageData(0, 0, 1, 1).data)
      return `rgba(${r}, ${g}, ${b},`
    }
    return toRGBA(color)
  }, [color])

  // build per-cell max-opacity array; cells inside the `text` glyphs get full
  // maxOpacity, the rest get a faint fraction (or full opacity when no text).
  const buildMaxArr = useCallback(
    (cols, rows, w, h) => {
      const cell = squareSize + gridGap
      const maxArr = new Float32Array(cols * rows)
      let mask = null
      if (text) {
        const off = document.createElement('canvas')
        off.width = Math.max(1, Math.floor(w))
        off.height = Math.max(1, Math.floor(h))
        const c = off.getContext('2d')
        if (c) {
          c.fillStyle = 'black'
          c.fillRect(0, 0, off.width, off.height)
          let fs = off.height * 0.6
          const font = (s) => `${fontWeight} ${s}px Sarabun, Arial, sans-serif`
          c.font = font(fs)
          const measured = c.measureText(text).width || 1
          fs = Math.min((off.width * 0.82) / measured * fs, off.height * 0.82)
          c.font = font(fs)
          c.fillStyle = 'white'
          c.textAlign = 'center'
          c.textBaseline = 'middle'
          c.fillText(text, off.width / 2, off.height / 2)
          const data = c.getImageData(0, 0, off.width, off.height).data
          mask = new Uint8Array(cols * rows)
          for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
              const x = Math.floor(i * cell + squareSize / 2)
              const y = Math.floor(j * cell + squareSize / 2)
              if (x < off.width && y < off.height && data[(y * off.width + x) * 4] > 128) {
                mask[i * rows + j] = 1
              }
            }
          }
        }
      }
      const bgMax = text ? maxOpacity * bgOpacityFactor : maxOpacity
      for (let i = 0; i < maxArr.length; i++) {
        maxArr[i] = mask && mask[i] ? maxOpacity : bgMax
      }
      return maxArr
    },
    [squareSize, gridGap, maxOpacity, text, fontWeight, bgOpacityFactor]
  )

  const setupCanvas = useCallback(
    (canvas, width, height) => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      const cols = Math.ceil(width / (squareSize + gridGap))
      const rows = Math.ceil(height / (squareSize + gridGap))
      const maxArr = buildMaxArr(cols, rows, width, height)
      const squares = new Float32Array(cols * rows)
      for (let i = 0; i < squares.length; i++) squares[i] = Math.random() * maxArr[i]
      return { cols, rows, squares, maxArr, dpr }
    },
    [squareSize, gridGap, buildMaxArr]
  )

  const updateSquares = useCallback(
    (squares, maxArr, deltaTime) => {
      for (let i = 0; i < squares.length; i++) {
        if (Math.random() < flickerChance * deltaTime) {
          squares[i] = Math.random() * maxArr[i]
        }
      }
    },
    [flickerChance]
  )

  const drawGrid = useCallback(
    (ctx, width, height, cols, rows, squares, dpr) => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = 'transparent'
      ctx.fillRect(0, 0, width, height)
      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const opacity = squares[i * rows + j]
          if (opacity <= 0.001) continue
          ctx.fillStyle = `${memoizedColor}${opacity})`
          ctx.fillRect(
            i * (squareSize + gridGap) * dpr,
            j * (squareSize + gridGap) * dpr,
            squareSize * dpr,
            squareSize * dpr
          )
        }
      }
    },
    [memoizedColor, squareSize, gridGap]
  )

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    const ctx = canvas?.getContext('2d') ?? null
    let animationFrameId = null
    let resizeObserver = null
    let intersectionObserver = null
    let gridParams = null

    if (canvas && container && ctx) {
      const updateCanvasSize = () => {
        const newWidth = width || container.clientWidth
        const newHeight = height || container.clientHeight
        setCanvasSize({ width: newWidth, height: newHeight })
        gridParams = setupCanvas(canvas, newWidth, newHeight)
      }
      updateCanvasSize()

      let lastTime = 0
      const animate = (time) => {
        if (!isInView || !gridParams) return
        const deltaTime = (time - lastTime) / 1000
        lastTime = time
        updateSquares(gridParams.squares, gridParams.maxArr, deltaTime)
        drawGrid(ctx, canvas.width, canvas.height, gridParams.cols, gridParams.rows, gridParams.squares, gridParams.dpr)
        animationFrameId = requestAnimationFrame(animate)
      }

      resizeObserver = new ResizeObserver(() => updateCanvasSize())
      resizeObserver.observe(container)
      intersectionObserver = new IntersectionObserver(
        ([entry]) => setIsInView(entry.isIntersecting),
        { threshold: 0 }
      )
      intersectionObserver.observe(canvas)
      if (isInView) animationFrameId = requestAnimationFrame(animate)
    }

    return () => {
      if (animationFrameId !== null) cancelAnimationFrame(animationFrameId)
      if (resizeObserver) resizeObserver.disconnect()
      if (intersectionObserver) intersectionObserver.disconnect()
    }
  }, [setupCanvas, updateSquares, drawGrid, width, height, isInView])

  return (
    <div ref={containerRef} className={cn(`h-full w-full ${className ?? ''}`)} {...props}>
      <canvas
        ref={canvasRef}
        className="pointer-events-none"
        style={{ width: canvasSize.width, height: canvasSize.height }}
      />
    </div>
  )
}

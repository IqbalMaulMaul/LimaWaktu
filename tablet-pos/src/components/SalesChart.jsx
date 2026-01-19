import React, { useRef, useEffect } from "react";
import { Bar } from "react-chartjs-2";
import Chart from "chart.js/auto";

export default function SalesChart({ data = [], label = "Grafik Penjualan" }) {
  const chartRef = useRef(null);

  const labels = (data || []).map((d) => d.name);
  const values = (data || []).map((d) => d.qty || 0);

  const chartData = {
    labels,
    datasets: [
      {
        label: label,
        data: values,
        backgroundColor: (context) => {
          // fallback color (will be replaced in useEffect when ctx available)
          return "rgba(16,185,129,0.85)";
        },
        borderRadius: 10,
        maxBarThickness: 80,
      },
    ],
  };

  const options = {
    maintainAspectRatio: false,
    layout: { padding: { top: 12, right: 12, left: 12, bottom: 12 } },
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: "#111827",
        titleColor: "#fff",
        bodyColor: "#fff",
        padding: 10,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: "#6b7280", padding: 8, maxRotation: 0, minRotation: 0 },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: "#eef2f7",
          drawBorder: false,
        },
        ticks: { color: "#6b7280", stepSize: Math.max(1, Math.ceil((Math.max(...values, 1) / 5))) },
      },
    },
  };

  // plugin to draw value labels on top of bars
  const valuePlugin = {
    id: "valueLabels",
    afterDatasetsDraw(chart) {
      const { ctx, data, scales } = chart;
      ctx.save();
      data.datasets.forEach((dataset, datasetIndex) => {
        const meta = chart.getDatasetMeta(datasetIndex);
        meta.data.forEach((bar, index) => {
          const value = dataset.data[index];
          const x = bar.x;
          const y = bar.y - 8;
          ctx.fillStyle = "#0f172a";
          ctx.font = "600 12px Inter, system-ui, Arial";
          ctx.textAlign = "center";
          ctx.fillText(String(value), x, y);
        });
      });
      ctx.restore();
    },
  };

  // create vertical gradient for bars when canvas is ready
  useEffect(() => {
    const chart = chartRef.current;
    if (!chart) return;
    const canvas = chart.canvas;
    const ctx = canvas.getContext("2d");
    const height = canvas.height || 300;
    const gradient = ctx.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, "rgba(16,185,129,0.95)");
    gradient.addColorStop(1, "rgba(16,185,129,0.65)");
    // apply gradient to dataset background
    try {
      chart.data.datasets[0].backgroundColor = gradient;
      chart.update();
    } catch (e) {
      // ignore
    }
  }, [labels.join(","), values.join(",")]);

  return (
    <div style={{ height: 360, padding: 12, background: "white", borderRadius: 12, boxShadow: "0 6px 18px rgba(15,23,42,0.06)" }}>
      <div style={{ padding: "8px 12px 0 12px", color: "#111827", fontWeight: 700 }}>{label}</div>
      <div style={{ height: "calc(100% - 28px)", paddingTop: 8 }}>
        <Bar ref={chartRef} data={chartData} options={options} plugins={[valuePlugin]} />
      </div>
    </div>
  );
}
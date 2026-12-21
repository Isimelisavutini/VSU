import { useEffect, useRef, useState } from 'react';
import { max } from 'd3-array';
import { axisLeft } from 'd3-axis';
import { scaleBand, scaleLinear } from 'd3-scale';
import { select } from 'd3-selection';
import { arc, pie, type PieArcDatum } from 'd3-shape';
import { CAT_COLORS } from './data';

type Datum = { category: string; value: number };

interface Props {
  data: Datum[];
  type: 'donut' | 'bar';
  dark: boolean;
  total: string;
  fmt: (usd: number) => string;
}

/** Spend-by-category chart drawn with D3 into an SVG that React owns. */
export default function Chart({ data, type, dark, total, fmt }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState({ w: 260, h: 240 });

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth || 260, h: el.clientHeight || 240 }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const { w: width, h: height } = size;
    const svg = select(svgEl).attr('width', width).attr('height', height);
    svg.selectAll('*').remove();
    if (data.length === 0) return;

    const textColor = dark ? '#e2e8f0' : '#334155';
    const color = (c: string) => CAT_COLORS[c] || '#64748b';

    if (type === 'donut') {
      const radius = Math.min(width, height) / 2 - 12;
      const g = svg.append('g').attr('transform', `translate(${width / 2}, ${height / 2})`);
      const pieGen = pie<Datum>().value((d) => d.value).sort(null);
      const arcGen = arc<PieArcDatum<Datum>>().innerRadius(radius * 0.58).outerRadius(radius);
      g.selectAll('path')
        .data(pieGen(data))
        .enter()
        .append('path')
        .attr('d', arcGen)
        .attr('fill', (d) => color(d.data.category))
        .attr('stroke', dark ? '#0f172a' : '#ffffff')
        .attr('stroke-width', 2)
        .append('title')
        .text((d) => `${d.data.category}: ${fmt(d.data.value)}/mo`);
      g.append('text').attr('text-anchor', 'middle').attr('dy', '-0.2em').attr('fill', dark ? '#94a3b8' : '#64748b').attr('font-size', '11px').text('Monthly');
      g.append('text').attr('text-anchor', 'middle').attr('dy', '1.1em').attr('fill', textColor).attr('font-size', '15px').attr('font-weight', '700').text(total);
    } else {
      const m = { top: 10, right: 16, bottom: 24, left: 150 };
      const w = Math.max(width - m.left - m.right, 100);
      const h = Math.max(height - m.top - m.bottom, 100);
      const g = svg.append('g').attr('transform', `translate(${m.left}, ${m.top})`);
      const x = scaleLinear().domain([0, (max(data, (d) => d.value) ?? 0) * 1.15]).range([0, w]);
      const y = scaleBand().domain(data.map((d) => d.category)).range([0, h]).padding(0.28);
      g.selectAll('rect')
        .data(data)
        .enter()
        .append('rect')
        .attr('y', (d) => y(d.category) ?? 0)
        .attr('height', y.bandwidth())
        .attr('x', 0)
        .attr('width', (d) => x(d.value))
        .attr('rx', 6)
        .attr('fill', (d) => color(d.category))
        .append('title')
        .text((d) => `${d.category}: ${fmt(d.value)}/mo`);
      g.append('g').call(axisLeft(y).tickSize(0)).selectAll('text').attr('fill', textColor).attr('font-size', '11px');
      g.selectAll('.domain').remove();
    }
  }, [data, type, dark, total, fmt, size]);

  return (
    <div ref={boxRef} className="w-full h-60 flex items-center justify-center relative">
      {data.length === 0 ? <p className="text-xs text-slate-400">Add an expense to see the breakdown.</p> : <svg ref={svgRef} />}
    </div>
  );
}

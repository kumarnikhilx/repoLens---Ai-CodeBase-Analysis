import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  darkMode: true,
  fontFamily: 'Inter, system-ui, sans-serif',
  themeVariables: {
    background:        '#05080f',
    mainBkg:           '#0a1628',
    nodeBorder:        '#2d7eff',
    clusterBkg:        '#0d1e35',
    titleColor:        '#f0f6ff',
    edgeLabelBackground: '#0a1628',
    lineColor:         '#2d7eff',
    primaryColor:      '#1a2d52',
    primaryTextColor:  '#f0f6ff',
    primaryBorderColor:'#2d7eff',
    secondaryColor:    '#0d1e35',
    tertiaryColor:     '#112040',
  },
});

let diagramCounter = 0;

export default function MermaidDiagram({ chart }) {
  const containerRef = useRef(null);
  const idRef = useRef(`mermaid-${++diagramCounter}`);

  useEffect(() => {
    if (!chart || !containerRef.current) return;

    let isMounted = true;

    const render = async () => {
      try {
        // Generate unique ID for every render attempt to avoid collision in strict mode
        const id = `mermaid-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
        
        let cleanChart = chart || '';
        cleanChart = cleanChart.replace(/```[a-z]*\n?/gi, '');
        cleanChart = cleanChart.replace(/```/gi, '');
        cleanChart = cleanChart.trim();

        const { svg } = await mermaid.render(id, cleanChart);
        
        if (isMounted && containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch (err) {
        if (isMounted && containerRef.current) {
          containerRef.current.innerHTML = `<pre style="color:#ff4d6d;font-size:0.78rem;white-space:pre-wrap;padding:1rem;overflow-x:auto;">${chart}</pre>`;
        }
      }
    };

    render();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (!chart) return null;

  return (
    <div style={{
      overflowX: 'auto',
      background: 'rgba(5,8,15,0.7)',
      border: '1px solid rgba(45,126,255,0.15)',
      borderRadius: '12px',
      padding: '1.5rem',
    }}>
      <div ref={containerRef} />
    </div>
  );
}

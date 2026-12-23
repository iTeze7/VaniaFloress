const PineSprig = () => (
  <g fill="none" stroke="currentColor" strokeLinecap="round">
    <path d="M-27 0H27" strokeWidth="2" />
    {[-21, -14, -7, 0, 7, 14, 21].map((x) => (
      <path key={x} d={`M${x} 0l-9 -10M${x} 0l-9 10M${x + 3} 0l-5 -14M${x + 3} 0l-5 14`} strokeWidth="1.6" />
    ))}
  </g>
);

const ChristmasGreenery = () => (
  <div className="christmas-greenery" aria-hidden="true" data-testid="christmas-greenery">
    <svg viewBox="0 0 1000 155" className="christmas-greenery-art" focusable="false">
      <g className="text-christmas-green">
        <path d="M10 38Q245 140 460 43M540 43Q755 140 990 38" fill="none" stroke="currentColor" strokeWidth="5" />
        {Array.from({ length: 30 }, (_, i) => {
          const side = i < 15 ? 0 : 1;
          const t = (i % 15) / 14;
          const x = 18 + t * 432 + side * 532;
          const y = 40 + Math.sin(t * Math.PI) * 48;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${(0.5 - t) * 42})`}><PineSprig /></g>;
        })}
        <circle cx="500" cy="59" r="37" fill="none" stroke="currentColor" strokeWidth="10" opacity="0.18" />
        {Array.from({ length: 20 }, (_, i) => (
          <g key={i} transform={`translate(500 59) rotate(${i * 18}) translate(0 -37) rotate(20) scale(0.55)`}><PineSprig /></g>
        ))}
      </g>
      <g className="text-christmas-red" fill="currentColor">
        {[100, 270, 415, 585, 730, 900].map((x, i) => (
          <g key={x} transform={`translate(${x} ${i % 3 === 1 ? 86 : 64})`}>
            <circle cx="0" cy="0" r="4" /><circle cx="7" cy="4" r="4" /><circle cx="-5" cy="6" r="4" />
          </g>
        ))}
        <path d="M500 89C465 61 464 105 494 98L484 124 499 117 505 126 507 98C539 108 536 63 500 89Z" />
        <circle cx="500" cy="94" r="6" />
      </g>
      <g className="text-christmas-gold" fill="currentColor">
        {[180, 350, 650, 820].map((x) => (
          <g key={x}><path d={`M${x} 91v15`} stroke="currentColor" strokeWidth="1" /><circle cx={x} cy="113" r="7" /><circle cx={x - 2} cy="111" r="2" className="text-christmas-cream" /></g>
        ))}
        <path d="M500 10l2 5 6 1-5 4 1 6-4-3-5 3 1-6-4-4 5-1Z" />
      </g>
    </svg>
  </div>
);

export default ChristmasGreenery;
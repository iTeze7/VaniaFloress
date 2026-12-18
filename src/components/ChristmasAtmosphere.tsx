const snowflakes = Array.from({ length: 32 }, (_, index) => ({
  left: `${(index * 31 + 5) % 100}%`,
  size: `${9 + (index % 4) * 3}px`,
  duration: `${13 + (index % 7) * 2}s`,
  delay: `${-index * 1.35}s`,
}));

const ChristmasAtmosphere = () => {
  return (
    <div
      aria-hidden="true"
      data-testid="site-christmas-atmosphere"
      className="site-christmas-atmosphere"
    >
      {snowflakes.map((flake, index) => (
        <span
          key={index}
          className="site-christmas-flake"
          style={{
            left: flake.left,
            fontSize: flake.size,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
};

export default ChristmasAtmosphere;

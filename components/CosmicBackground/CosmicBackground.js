export default function CosmicBackground() {
  return (
    <>
      <div className="cosmic-bg" aria-hidden="true">
        <div className="aurora-orb aurora-orb--purple" />
        <div className="aurora-orb aurora-orb--teal" />
        <div className="aurora-orb aurora-orb--pink" />
      </div>
      <div className="particles" aria-hidden="true">
        {Array.from({ length: 20 }, (_, i) => (
          <span
            key={i}
            className="particle"
            style={{
              '--x': `${(i * 17 + 5) % 95}%`,
              '--y': `${(i * 23 + 10) % 90}%`,
              '--duration': `${4 + (i % 5)}s`,
              '--delay': `${(i * 0.3) % 3}s`,
            }}
          />
        ))}
      </div>
    </>
  );
}

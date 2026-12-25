/** The printed edge of the cloth, where a wax maker signs. */
export function Selvedge({ text }: { text: string }) {
  return (
    <p className="selvedge">
      <span>{text}</span>
      {Array.from({ length: 7 }, (_, i) => (
        <span key={i} aria-hidden>
          {text}
        </span>
      ))}
    </p>
  );
}

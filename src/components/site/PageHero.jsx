export default function PageHero({ title, text, children }) {
  return (
    <div className="bg-primary text-primary-foreground -mt-px rounded-b-[28px] shadow-[0_8px_24px_#e3642a40]">
      <div className="max-w-[1060px] mx-auto px-5 pt-7 pb-11">
        <h1 className="text-4xl md:text-6xl font-bold mb-3">{title}</h1>
        <p className="max-w-[600px] text-lg">{text}</p>
        {children && <div className="mt-5 flex flex-wrap gap-3">{children}</div>}
      </div>
    </div>
  );
}
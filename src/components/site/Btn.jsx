const STYLES = {
  yellow: "bg-highlight text-navy shadow-[0_4px_0_#c99a2e]",
  orange: "bg-primary text-primary-foreground shadow-[0_4px_0_#b44e1f]",
  white: "bg-white text-navy shadow-[0_4px_0_#dcdcdc]",
};

export default function Btn({ as: Comp = "button", variant = "yellow", className = "", ...props }) {
  return <Comp className={`inline-block font-bold px-6 py-3 rounded-full transition-transform active:translate-y-[3px] disabled:opacity-60 ${STYLES[variant]} ${className}`} {...props} />;
}
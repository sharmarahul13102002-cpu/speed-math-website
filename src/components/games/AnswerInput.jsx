import { useState } from "react";
import Btn from "@/components/site/Btn";

export default function AnswerInput({ onSubmit, label = "Submit", type = "number", placeholder = "Your answer" }) {
  const [v, setV] = useState("");
  const submit = (e) => { e.preventDefault(); if (v.trim() === "") return; onSubmit(v.trim()); setV(""); };
  return (
    <form onSubmit={submit} className="flex flex-wrap gap-3 justify-center mt-4">
      <input autoFocus type={type} value={v} onChange={(e) => setV(e.target.value)} placeholder={placeholder}
        className="h-12 w-56 rounded-[14px] border-2 border-input px-4 text-lg font-bold text-center bg-card focus:outline-none focus:border-primary" />
      <Btn variant="yellow" type="submit">{label}</Btn>
    </form>
  );
}
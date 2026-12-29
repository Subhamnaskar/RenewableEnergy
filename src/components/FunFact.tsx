export default function FunFact({ text }: { text: string }) {
  return (
    <div className="card flex gap-3 border-sun-300 bg-sun-100/60 p-4">
      <span className="text-2xl" aria-hidden>💡</span>
      <div>
        <div className="font-display text-lg font-bold">Fun fact</div>
        <p className="text-sm">{text}</p>
      </div>
    </div>
  )
}

/** The bar under the stories. */
export default function StoryFooter() {
  return (
    <div className="flex gap-2.5 border-t border-chalk bg-parchment px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
      <a
        href="/Harsha_Peddinti.pdf"
        target="_blank"
        rel="noopener"
        className="flex h-11 flex-1 items-center justify-center rounded-[10px] border border-mist bg-paper text-[15px] font-medium text-graphite"
      >
        Resume
      </a>
      <a
        href="https://www.linkedin.com/in/harshapeddinti/"
        target="_blank"
        rel="noopener"
        className="flex h-11 flex-1 items-center justify-center rounded-[10px] bg-ink text-[15px] font-medium text-parchment"
      >
        LinkedIn
      </a>
    </div>
  );
}

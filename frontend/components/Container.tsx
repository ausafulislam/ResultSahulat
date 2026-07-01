export default function Container({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`pt-[150px] px-5 sm:px-8 py-10 sm:py-16 max-w-[1200px] mx-auto min-h-[60vh] ${className}`}>
      {children}
    </div>
  );
}

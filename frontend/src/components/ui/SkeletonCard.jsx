export default function SkeletonCard() {
  return (
    <div className="flex flex-col w-full">
      <div className="skel aspect-square w-full"></div>
      <div className="skel h-3.5 mt-2 w-4/5"></div>
      <div className="skel h-5 mt-2 w-[45%]"></div>
    </div>
  );
}

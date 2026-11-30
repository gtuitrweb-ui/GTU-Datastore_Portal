import logo from "@/assets/gtu-logo.webp.asset.json";

export function GtuLogo({ className = "h-12 w-12" }: { className?: string }) {
  return <img src={logo.url} alt="Gujarat Technological University logo" className={`${className} object-contain`} />;
}

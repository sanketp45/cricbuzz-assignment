import { PrintCard } from "@/components/raju/PrintCard";
import { PhoneFrame } from "../_components/PhoneFrame";

export default function PhoneLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PhoneFrame>{children}</PhoneFrame>
      <PrintCard />
    </>
  );
}

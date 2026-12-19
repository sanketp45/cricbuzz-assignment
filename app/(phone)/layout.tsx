import { PrintCard } from "@/components/raju/PrintCard";
import { ProtoProvider } from "@/lib/proto-store";
import { PhoneFrame } from "../_components/PhoneFrame";

export default function PhoneLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtoProvider>
      <PhoneFrame>{children}</PhoneFrame>
      <PrintCard />
    </ProtoProvider>
  );
}

import type { Metadata } from "next";
import { Container } from "@/components/layout/Container";
import { ProfileDashboard } from "@/components/profile/ProfileDashboard";

export const metadata: Metadata = { title: "Perfil" };

export default function ProfilePage() {
  return (
    <Container className="py-10">
      <ProfileDashboard />
    </Container>
  );
}

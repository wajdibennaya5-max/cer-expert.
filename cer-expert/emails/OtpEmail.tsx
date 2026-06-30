import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface OtpEmailProps {
  firstName: string;
  code: string;
}

const cerRed = "#b31b1b";
const ink = "#0c0c12";

export default function OtpEmail({ firstName, code }: OtpEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>Votre code de connexion CER Expert : {code}</Preview>
      <Body style={{ backgroundColor: ink, fontFamily: "Arial, sans-serif", padding: "32px 0" }}>
        <Container
          style={{
            backgroundColor: "#15151f",
            borderRadius: 16,
            padding: 32,
            maxWidth: 420,
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Heading style={{ color: "#fff", fontSize: 20, marginBottom: 4 }}>CER Expert</Heading>
          <Text style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, marginTop: 0 }}>
            Gestion de chantier photovoltaïque
          </Text>

          <Text style={{ color: "#fff", fontSize: 15, marginTop: 24 }}>Bonjour {firstName},</Text>
          <Text style={{ color: "rgba(255,255,255,0.75)", fontSize: 14, lineHeight: "22px" }}>
            Voici votre code de connexion à usage unique. Il est valable 10 minutes.
          </Text>

          <Section style={{ textAlign: "center", margin: "28px 0" }}>
            <Text
              style={{
                display: "inline-block",
                fontSize: 32,
                fontWeight: 700,
                letterSpacing: 8,
                color: "#fff",
                background: `linear-gradient(135deg, ${cerRed}, #f0a202)`,
                padding: "14px 28px",
                borderRadius: 12,
              }}
            >
              {code}
            </Text>
          </Section>

          <Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 12, lineHeight: "18px" }}>
            Si vous n'avez pas demandé ce code, ignorez cet email — votre compte reste sécurisé.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

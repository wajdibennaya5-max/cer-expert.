import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Row,
  Column,
  Text,
} from "@react-email/components";

interface ReportEmailProps {
  projectName: string;
  projectCode: string;
  date: string;
  authorName: string;
  summary: string;
}

const cerRed = "#b31b1b";
const ink = "#0c0c12";

export default function ReportEmail({
  projectName,
  projectCode,
  date,
  authorName,
  summary,
}: ReportEmailProps) {
  return (
    <Html>
      <Head />
      <Preview>
        Rapport journalier {projectName} — {date}
      </Preview>
      <Body style={{ backgroundColor: ink, fontFamily: "Arial, sans-serif", padding: "32px 0" }}>
        <Container
          style={{
            backgroundColor: "#15151f",
            borderRadius: 16,
            padding: 32,
            maxWidth: 520,
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <Row>
            <Column>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 99,
                  background: cerRed,
                  display: "inline-block",
                  marginRight: 8,
                }}
              />
              <Text style={{ color: "rgba(255,255,255,0.6)", fontSize: 12, display: "inline" }}>
                CER EXPERT — RAPPORT JOURNALIER
              </Text>
            </Column>
          </Row>

          <Heading style={{ color: "#fff", fontSize: 22, marginTop: 12 }}>
            {projectName} <span style={{ color: "rgba(255,255,255,0.4)" }}>· {projectCode}</span>
          </Heading>
          <Text style={{ color: "rgba(255,255,255,0.6)", fontSize: 14 }}>
            Date : {date} — Rédigé par {authorName}
          </Text>

          <Hr style={{ borderColor: "rgba(255,255,255,0.08)", margin: "20px 0" }} />

          <Text style={{ color: "rgba(255,255,255,0.85)", fontSize: 14, lineHeight: "22px" }}>
            {summary}
          </Text>

          <Hr style={{ borderColor: "rgba(255,255,255,0.08)", margin: "20px 0" }} />

          <Text style={{ color: "rgba(255,255,255,0.45)", fontSize: 12 }}>
            Le rapport complet (météo, feuille de temps, approvisionnement, quantités,
            visites) est joint en PDF à cet email.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

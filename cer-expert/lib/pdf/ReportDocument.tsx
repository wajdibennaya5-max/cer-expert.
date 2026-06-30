import { Document, Page, Text, View, StyleSheet, Font } from "@react-pdf/renderer";

/**
 * Mise en page PDF du rapport journalier, générée côté serveur
 * (convex/reports.ts) via @react-pdf/renderer. Reprend les mêmes
 * sections que la feuille Excel d'origine : en-tête météo/arrêts,
 * feuille de temps, approvisionnement, quantités, visites, HSE,
 * remarques.
 */

const CER_RED = "#b31b1b";
const INK = "#111118";
const MUTED = "#555562";

const styles = StyleSheet.create({
  page: { padding: 32, fontSize: 9, color: INK, fontFamily: "Helvetica" },
  headerBar: {
    backgroundColor: CER_RED,
    margin: -32,
    marginBottom: 16,
    padding: 20,
    paddingBottom: 16,
  },
  headerTitle: { color: "#fff", fontSize: 18, fontFamily: "Helvetica-Bold" },
  headerSub: { color: "#fdecec", fontSize: 10, marginTop: 2 },
  section: { marginBottom: 14 },
  sectionTitle: {
    fontSize: 11,
    fontFamily: "Helvetica-Bold",
    color: CER_RED,
    marginBottom: 6,
    borderBottom: `1pt solid ${CER_RED}`,
    paddingBottom: 3,
  },
  row: { flexDirection: "row", marginBottom: 3 },
  label: { width: 160, color: MUTED },
  value: { flex: 1, fontFamily: "Helvetica-Bold" },
  table: { borderTop: "1pt solid #ddd", borderLeft: "1pt solid #ddd" },
  tr: { flexDirection: "row" },
  th: {
    flex: 1,
    backgroundColor: "#f3e4e4",
    padding: 4,
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    borderRight: "1pt solid #ddd",
    borderBottom: "1pt solid #ddd",
  },
  td: {
    flex: 1,
    padding: 4,
    fontSize: 8,
    borderRight: "1pt solid #ddd",
    borderBottom: "1pt solid #ddd",
  },
  footer: { position: "absolute", bottom: 20, left: 32, right: 32, fontSize: 7, color: MUTED, textAlign: "center" },
});

export interface ReportPdfData {
  projectName: string;
  projectCode: string;
  date: string;
  weather: { ensoleille: boolean; nuageux: boolean; pluvieux: boolean; venteux: boolean };
  temperatureMinC?: number;
  temperatureMaxC?: number;
  terrainState?: string;
  weatherStoppage: boolean;
  weatherStoppageHours?: number;
  supplyStoppage: boolean;
  supplyStoppageHours?: number;
  timesheet: { rowNo: number; name: string; post?: string; taskName?: string; taskCode?: string; hours?: number }[];
  supply: { equipmentType?: string; rentalHours?: number; deliveryNoteNumber?: string; arrivalTime?: string; unloadingEndTime?: string }[];
  quantities: { taskCode?: string; detail?: string; unit?: string; quantity?: number }[];
  visits: { visitorName: string; organization?: string; reason?: string }[];
  hseNotes?: string;
  remarks?: string;
  authorName: string;
}

function weatherLabel(w: ReportPdfData["weather"]) {
  const active = [
    w.ensoleille && "Ensoleillé",
    w.nuageux && "Nuageux",
    w.pluvieux && "Pluvieux",
    w.venteux && "Venteux",
  ].filter(Boolean);
  return active.length > 0 ? active.join(" · ") : "—";
}

export default function ReportDocument({ data }: { data: ReportPdfData }) {
  return (
    <Document title={`Rapport ${data.projectCode} ${data.date}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerBar}>
          <Text style={styles.headerTitle}>RAPPORT JOURNALIER DE CHANTIER</Text>
          <Text style={styles.headerSub}>
            {data.projectName} · {data.projectCode} — {data.date}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conditions & arrêts</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Météo</Text>
            <Text style={styles.value}>{weatherLabel(data.weather)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Température</Text>
            <Text style={styles.value}>
              Min {data.temperatureMinC ?? "—"}°C · Max {data.temperatureMaxC ?? "—"}°C
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>État du terrain</Text>
            <Text style={styles.value}>{data.terrainState ?? "—"}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Arrêt (météo)</Text>
            <Text style={styles.value}>
              {data.weatherStoppage ? `Oui — ${data.weatherStoppageHours ?? 0} h` : "Non"}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Arrêt (fournitures)</Text>
            <Text style={styles.value}>
              {data.supplyStoppage ? `Oui — ${data.supplyStoppageHours ?? 0} h` : "Non"}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Feuille de temps</Text>
          <View style={styles.table}>
            <View style={styles.tr}>
              <Text style={styles.th}>No.</Text>
              <Text style={[styles.th, { flex: 3 }]}>Nom et prénom</Text>
              <Text style={[styles.th, { flex: 2 }]}>Poste</Text>
              <Text style={[styles.th, { flex: 3 }]}>Tâche</Text>
              <Text style={styles.th}>Code</Text>
              <Text style={styles.th}>Temps</Text>
            </View>
            {data.timesheet.map((row) => (
              <View style={styles.tr} key={row.rowNo}>
                <Text style={styles.td}>{row.rowNo}</Text>
                <Text style={[styles.td, { flex: 3 }]}>{row.name}</Text>
                <Text style={[styles.td, { flex: 2 }]}>{row.post ?? "—"}</Text>
                <Text style={[styles.td, { flex: 3 }]}>{row.taskName ?? "—"}</Text>
                <Text style={styles.td}>{row.taskCode ?? "—"}</Text>
                <Text style={styles.td}>{row.hours ?? "—"}</Text>
              </View>
            ))}
          </View>
        </View>

        {data.supply.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Approvisionnement (matériel / engins / livraison)</Text>
            <View style={styles.table}>
              <View style={styles.tr}>
                <Text style={styles.th}>Type d'engin</Text>
                <Text style={styles.th}>Heures location</Text>
                <Text style={styles.th}>N° bon livraison</Text>
                <Text style={styles.th}>Arrivée</Text>
                <Text style={styles.th}>Fin déchargement</Text>
              </View>
              {data.supply.map((row, i) => (
                <View style={styles.tr} key={i}>
                  <Text style={styles.td}>{row.equipmentType ?? "—"}</Text>
                  <Text style={styles.td}>{row.rentalHours ?? "—"}</Text>
                  <Text style={styles.td}>{row.deliveryNoteNumber ?? "—"}</Text>
                  <Text style={styles.td}>{row.arrivalTime ?? "—"}</Text>
                  <Text style={styles.td}>{row.unloadingEndTime ?? "—"}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {data.quantities.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quantités travaillées</Text>
            <View style={styles.table}>
              <View style={styles.tr}>
                <Text style={styles.th}>Code</Text>
                <Text style={[styles.th, { flex: 3 }]}>Détail</Text>
                <Text style={styles.th}>Unité</Text>
                <Text style={styles.th}>Quantité</Text>
              </View>
              {data.quantities.map((row, i) => (
                <View style={styles.tr} key={i}>
                  <Text style={styles.td}>{row.taskCode ?? "—"}</Text>
                  <Text style={[styles.td, { flex: 3 }]}>{row.detail ?? "—"}</Text>
                  <Text style={styles.td}>{row.unit ?? "—"}</Text>
                  <Text style={styles.td}>{row.quantity ?? "—"}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {data.visits.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Visites</Text>
            {data.visits.map((v, i) => (
              <Text key={i} style={{ marginBottom: 2 }}>
                {v.visitorName} — {v.organization ?? "—"} ({v.reason ?? "—"})
              </Text>
            ))}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>HSE / Accidents de travail</Text>
          <Text>{data.hseNotes ?? "Aucun accident de travail à signaler."}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Remarques</Text>
          <Text>{data.remarks ?? "—"}</Text>
        </View>

        <Text style={styles.footer}>
          Rapport généré par CER Expert — rédigé par {data.authorName} — {data.date}
        </Text>
      </Page>
    </Document>
  );
}

import "server-only";
import { Document, Page, Text, View, Image as PdfImage, renderToBuffer } from "@react-pdf/renderer";
import { displayDate, reportContent } from "@/lib/report-content";
import type { ReportData } from "@/schemas/reports";

const green = "#086454";
const dark = "#173832";
const page = { padding: 50, paddingBottom: 76, fontSize: 11, lineHeight: 1.5, color: dark };
const label = { fontSize: 9, color: green, fontFamily: "Helvetica-Bold", letterSpacing: 1.3 };
const bold = { fontFamily: "Helvetica-Bold" };

export function renderReport(data: ReportData, logo?: Buffer) {
  const content = reportContent(data);
  return renderToBuffer(
    <Document title={`SEO performance report - ${data.client.name}`} author={data.author.name}>
      <Page size="A4" style={page}>
        <View style={{ borderTop: 5, borderColor: green, paddingTop: 24, marginBottom: 70 }}>
          {logo && <PdfImage src={logo} style={{ width: 120, height: 56, objectFit: "contain", objectPosition: "left" }} />}
        </View>
        <Text style={label}>SEO PERFORMANCE REPORT</Text>
        <Text style={{ ...bold, fontSize: 34, lineHeight: 1.2, marginVertical: 14 }}>{data.client.name}</Text>
        {data.client.website && <Text style={{ color: green }}>{data.client.website}</Text>}
        <Text style={{ fontSize: 17, marginTop: 10 }}>{content.periodLabel}</Text>
        <View style={{ marginTop: 74, padding: 22, backgroundColor: "#edf6f3" }}>
          <Text style={label}>PREPARED BY</Text>
          <Text style={{ ...bold, fontSize: 15, marginVertical: 6 }}>{content.preparedBy}</Text>
          <Text>{content.contact}</Text>
          <Text style={{ marginTop: 18 }}>Submitted {displayDate(data.draft.submittedOn)}</Text>
        </View>
      </Page>
      {content.sections.length > 0 && (
        <Page size="A4" style={page}>
          <View fixed style={{ borderBottom: 1, borderColor: green, paddingBottom: 10, marginBottom: 14 }}>
            <Text style={label}>SEO PERFORMANCE REPORT</Text>
            <Text style={{ fontSize: 10 }}>{data.client.name}   /   {content.periodLabel}</Text>
          </View>
          {content.sections.map(section => (
            <View key={section.title} style={{ marginBottom: 12 }}>
              <Text minPresenceAhead={40} style={{ ...bold, fontSize: 18, color: green, marginVertical: 8 }}>
                {section.title}
              </Text>
              {section.text.trim() && <Text>{section.text}</Text>}
              {section.blocks.map((block, index) => (
                <View key={index} style={{ marginTop: 12, borderLeft: 2, borderColor: "#acd4c8", paddingLeft: 12 }}>
                  <Text minPresenceAhead={34} style={{ ...bold, fontSize: 13 }}>{block.heading}</Text>
                  <Text minPresenceAhead={16} style={{ color: green, fontSize: 10, marginBottom: 3 }}>{block.context}</Text>
                  {block.lines.map((line, i) => <Text key={i}>{line}</Text>)}
                </View>
              ))}
            </View>
          ))}
          <Text fixed style={{ position: "absolute", bottom: 30, right: 50, color: green, fontSize: 9 }}
            render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        </Page>
      )}
    </Document>,
  );
}

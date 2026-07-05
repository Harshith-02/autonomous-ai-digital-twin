import os
import json
from datetime import datetime
from typing import Dict, Any
from sqlalchemy.orm import Session
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

from app.models.report import Report
from app.models.machine import Machine
from app.models.incident import Incident

def generate_report_pdf(report_type: str, db: Session) -> Dict[str, Any]:
    # Ensure reports directory exists
    os.makedirs("reports", exist_ok=True)
    
    timestamp_str = datetime.now().strftime("%Y%m%d_%H%M%S")
    pdf_filename = f"report_{report_type.lower()}_{timestamp_str}.pdf"
    pdf_path = os.path.join("reports", pdf_filename)
    
    # Query machines for the report data
    machines = db.query(Machine).all()
    unresolved_incidents = db.query(Incident).filter(Incident.resolved == False).all()
    
    # Calculate some summary stats
    total_power = sum(m.power_consumption for m in machines)
    avg_efficiency = sum(m.efficiency for m in machines) / len(machines) if machines else 0.0
    avg_health = sum(m.health for m in machines) / len(machines) if machines else 0.0
    total_production = sum(m.production_count for m in machines)
    incident_count = len(unresolved_incidents)
    
    risk_score = 10.0 # base score
    if incident_count > 0:
        risk_score += min(90.0, incident_count * 15.0 + (100.0 - avg_health) * 0.5)
    else:
        risk_score += min(40.0, (100.0 - avg_health) * 0.4)
    risk_score = round(risk_score, 1)

    # Prepare JSON metrics
    metrics_dict = {
        "total_power_kw": round(total_power, 2),
        "average_efficiency_pct": round(avg_efficiency, 2),
        "average_health_pct": round(avg_health, 2),
        "total_production_units": total_production,
        "active_incidents": incident_count,
        "risk_score": risk_score
    }
    
    # Document Title and Layout Setup
    doc = SimpleDocTemplate(pdf_path, pagesize=letter,
                            rightMargin=40, leftMargin=40, topMargin=40, bottomMargin=40)
    
    styles = getSampleStyleSheet()
    
    # Custom Styles for High-Fidelity Design
    title_style = ParagraphStyle(
        'ReportTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=24,
        textColor=colors.HexColor('#0F172A'), # dark slate
        spaceAfter=15
    )
    
    meta_style = ParagraphStyle(
        'ReportMeta',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        textColor=colors.HexColor('#64748B'),
        spaceAfter=25
    )
    
    section_title = ParagraphStyle(
        'SectionTitle',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=14,
        textColor=colors.HexColor('#1E293B'),
        spaceBefore=15,
        spaceAfter=10
    )
    
    body_style = ParagraphStyle(
        'ReportBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        textColor=colors.HexColor('#334155'),
        leading=14,
        spaceAfter=10
    )

    story = []
    
    # 1. Header Section
    story.append(Paragraph(f"Autonomous Factory {report_type} Operations Report", title_style))
    story.append(Paragraph(f"Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')} | Target: Industry 4.0 Digital Twin Platform", meta_style))
    story.append(Spacer(1, 10))
    
    # 2. Executive Summary
    summary_text = (
        f"This autonomous {report_type.lower()} report provides an operational health assessment of the factory environment. "
        f"Currently, the factory is operating at an average efficiency of {metrics_dict['average_efficiency_pct']}% with an average machinery health index of "
        f"{metrics_dict['average_health_pct']}%. There are {metrics_dict['active_incidents']} unresolved anomaly alerts active, yielding a plant operational risk "
        f"score of {metrics_dict['risk_score']}/100. Total live power consumption stands at {metrics_dict['total_power_kw']} kW."
    )
    story.append(Paragraph("Executive Summary", section_title))
    story.append(Paragraph(summary_text, body_style))
    story.append(Spacer(1, 10))
    
    # 3. Key Performance Indicators Table
    story.append(Paragraph("Key Performance Indicators (KPIs)", section_title))
    kpi_data = [
        ["Metric Name", "Current Value", "Operational Status"],
        ["Total Live Power Load", f"{metrics_dict['total_power_kw']} kW", "Nominal" if total_power < 100 else "Peak Load"],
        ["Average Plant Efficiency", f"{metrics_dict['average_efficiency_pct']}%", "Optimal" if avg_efficiency > 95 else "Degraded"],
        ["Average Machine Health", f"{metrics_dict['average_health_pct']}%", "Healthy" if avg_health > 85 else "Maintenance Required"],
        ["Cumulative Production", f"{metrics_dict['total_production_units']} units", "On Target"],
        ["Plant Operational Risk Score", f"{metrics_dict['risk_score']} / 100", "Low Risk" if risk_score < 30 else ("Moderate Risk" if risk_score < 60 else "High Critical Risk")]
    ]
    
    t_kpi = Table(kpi_data, colWidths=[2.5*inch, 2.0*inch, 2.5*inch])
    t_kpi.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#0F172A')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 10),
        ('BOTTOMPADDING', (0,0), (-1,0), 8),
        ('BACKGROUND', (0,1), (-1,-1), colors.HexColor('#F8FAFC')),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#E2E8F0')),
        ('FONTNAME', (0,1), (-1,-1), 'Helvetica'),
        ('FONTSIZE', (0,1), (-1,-1), 9),
        ('BOTTOMPADDING', (0,1), (-1,-1), 6),
    ]))
    story.append(t_kpi)
    story.append(Spacer(1, 15))
    
    # 4. Machine Status Breakdown Table
    story.append(Paragraph("Machine Telemetry and Condition Breakdown", section_title))
    machine_data = [["Machine ID", "Status", "Temp (°C)", "Vibration (mm/s)", "Efficiency", "Health", "Maint. Status"]]
    for m in machines:
        machine_data.append([
            m.id.upper(),
            m.status,
            f"{m.temperature:.1f}",
            f"{m.vibration:.2f}",
            f"{m.efficiency:.1f}%",
            f"{m.health:.1f}%",
            m.maintenance_status
        ])
        
    t_mach = Table(machine_data, colWidths=[1.1*inch, 0.9*inch, 1.0*inch, 1.3*inch, 0.9*inch, 0.8*inch, 1.2*inch])
    t_mach.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor('#334155')),
        ('TEXTCOLOR', (0,0), (-1,0), colors.whitesmoke),
        ('ALIGN', (0,0), (-1,-1), 'CENTER'),
        ('FONTNAME', (0,0), (-1,0), 'Helvetica-Bold'),
        ('FONTSIZE', (0,0), (-1,0), 9),
        ('BOTTOMPADDING', (0,0), (-1,0), 6),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor('#CBD5E1')),
        ('FONTSIZE', (0,1), (-1,-1), 8),
        ('BOTTOMPADDING', (0,1), (-1,-1), 4),
    ]))
    story.append(t_mach)
    story.append(Spacer(1, 15))
    
    # 5. Autonomous AI Recommendations
    story.append(Paragraph("Autonomous Multi-Agent Recommendations", section_title))
    
    recs = []
    if avg_health < 90.0:
        recs.append("<b>Maintenance Agent:</b> Schedule immediate ultrasonic inspection on machines with health below 80% (prioritize drilling and packaging).")
    if total_power > 80.0:
        recs.append("<b>Energy Agent:</b> High peak load detected. Shift non-critical drilling and cutting buffers to the evening/night cycles.")
    if incident_count > 0:
        recs.append(f"<b>Safety Agent:</b> Resolve the {incident_count} active critical warning triggers immediately to prevent physical degradation.")
    else:
        recs.append("<b>Safety Agent:</b> No critical safety triggers active. Continue normal operating protocols.")
    recs.append("<b>CEO Agent:</b> Maintain current production throughput. Re-evaluate parameters in the next 12 hours.")
    
    for r in recs:
        story.append(Paragraph(f"• {r}", body_style))
        
    # Build Document
    doc.build(story)
    
    # Write record to Database
    report_record = Report(
        name=f"{report_type} Operations Report",
        type=report_type,
        summary=summary_text,
        metrics=json.dumps(metrics_dict),
        pdf_path=pdf_path,
        risk_score=risk_score
    )
    db.add(report_record)
    db.commit()
    db.refresh(report_record)
    
    return {
        "id": report_record.id,
        "name": report_record.name,
        "type": report_record.type,
        "timestamp": report_record.timestamp.isoformat(),
        "summary": report_record.summary,
        "metrics": metrics_dict,
        "risk_score": report_record.risk_score
    }

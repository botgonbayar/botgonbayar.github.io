"""Generate the downloadable, one-page professional profile. Requires ReportLab."""
from reportlab.pdfgen.canvas import Canvas
from reportlab.lib import colors
from reportlab.lib.utils import simpleSplit
from reportlab.pdfbase.pdfmetrics import stringWidth
c=Canvas("../assets/Bat-Otgonbayar-Profile.pdf",pagesize=(612,792))
c.setTitle("Bat Otgonbayar | Identity & Access Management")
c.setAuthor("Bat Otgonbayar")
ink="#182032"; blue="#233EC3";gray="#425065"
def line(y):
    c.setStrokeColor(colors.HexColor("#bbc1ca"));c.line(44,792-y,568,792-y)
def put(x,y,text,size=11,font="Helvetica",color=ink,url=None):
    c.setFillColor(colors.HexColor(color));c.setFont(font,size);c.drawString(x,792-y,text)
    if url:c.linkURL(url,(x,792-y-2,x+stringWidth(text,font,size),792-y+size),relative=0,thickness=0)
def paragraph(y,text):
    for part in simpleSplit(text,"Helvetica",11,520):
        put(44,y,part,11,"Helvetica",gray);y+=15
    return y
def section(y,title):
    line(y);put(44,y+21,title.upper(),10,"Helvetica-Bold",blue);return y+43
def role(y,name,title,date,description):
    put(44,y,name,13,"Helvetica-Bold")
    put(44+stringWidth(name,"Helvetica-Bold",13)+9,y,title,11)
    put(568-stringWidth(date,"Helvetica",10),y,date,10,"Helvetica",gray)
    return paragraph(y+18,description)+13
put(44,48,"IDENTITY & ACCESS MANAGEMENT     /     IT OPERATIONS",10,"Helvetica-Bold",blue)
put(44,94,"Bat Otgonbayar",41,"Times-Roman")
put(44,117,"Denver, CO",10)
put(120,117,"batotgonbayar@proton.me",10,"Helvetica",blue,"mailto:batotgonbayar@proton.me")
put(267,117,"linkedin.com/in/botgonbayar",10,"Helvetica",blue,"https://linkedin.com/in/botgonbayar")
put(420,117,"github.com/botgonbayar",10,"Helvetica",blue,"https://github.com/botgonbayar")
y=paragraph(148,"IT operations engineer focused on employee access, identity provisioning and PowerShell automation. At AbsenceSoft, I cut SharePoint site setup from 30 minutes to 5 minutes per client site.")
y=section(y+8,"Selected experience")
y=role(y,"Jeppesen ForeFlight","IT Operations Engineer I","Sep 2026 – Present","I troubleshoot user provisioning between Okta and GitHub, review group provisioning in Keyfactor and handle onboarding and offboarding. I write runbooks, revise knowledge base articles and create Figma boards for the help desk.")
y=role(y,"AbsenceSoft","IT Support Technician","Dec 2025 – Jun 2026","I automated client site provisioning with PnP PowerShell and an Entra ID app registration. I managed account access across Microsoft 365, Google Workspace and AWS IAM Identity Center, and supported about 300 Windows and macOS devices.")
y=role(y,"CannonDesign","Service Desk Analyst Intern","2025","I supported provisioning, Conditional Access troubleshooting and Intune compliance in a hybrid Windows and macOS environment.")
y=role(y,"Onward Energy","IT Systems Technician","2024 – 2025","I supported identity lifecycle workflows with Microsoft Entra ID, Active Directory and Delinea Secret Server.")
y=section(y,"Independent projects")
put(44,y,"Active Directory and PowerShell   /   View scripts",12,"Helvetica-Bold",blue,"https://github.com/botgonbayar/Active-Directory-Series/tree/main/scripts")
y=paragraph(y+17,"I built a Windows Server 2025 lab and wrote scripts for bulk provisioning, inactive account cleanup and permission reviews.")+12
put(44,y,"Microsoft Sentinel   /   Read investigation",12,"Helvetica-Bold",blue,"https://botgonbayar.github.io/writeups/honeypot-sentinel-cloud/")
y=paragraph(y+17,"I analyzed 26,066 failed Windows logons with KQL. A single source IP accounted for 75.7% of the attempts recorded in my honeypot lab.")+10
y=section(y,"Selected certifications & education")
y=paragraph(y,"Microsoft Identity and Access Administrator Associate (SC-300)  /  Okta Certified Professional")
y=paragraph(y,"GIAC GCIH, GSEC, GFACT  /  CompTIA CySA+, Security+")+6
y=paragraph(y,"SANS Cyber Academy graduate, 2026  /  AAS in Cybersecurity, Community College of Aurora, 2024")
print('Last baseline',y-15)
assert y<759
c.save()

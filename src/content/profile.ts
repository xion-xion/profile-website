/**
 * THE PROFILE FACTS.
 *
 * TRANSITIONAL. Every entry below was transcribed from the Master Profile
 * for the site shell, and every entry cites the Master Profile line range
 * it came from. The generated content module replaces this file in the
 * content ticket, and it carries the same facts with the same ranges.
 *
 * Master profile: /home/xion/resume-creator/Khairi_Information.md (909 lines).
 *
 * pending #98: Bursa Ops is not documented in the master profile yet
 * (xion-xion/resume-creator#98). It is omitted from every index on purpose.
 */

/** One named part of a multi-part problem statement. */
export interface ProblemPart {
  label: string;
  text: string;
}

export type GroupKey = 'facility' | 'production' | 'health';

export interface Engagement {
  /** Short reference used by the index views. */
  ref: string;
  title: string;
  group: GroupKey;
  /** Client site or production line. */
  site: string;
  /** Human date range, as written in the master profile. */
  period: string;
  /** Sortable ISO start month. */
  start: string;
  /** Sortable ISO end month, empty string for work still running. */
  end: string;
  /** One line summary of the problem and the answer. */
  summary: string;
  /** Two to three outcome bullets. Neutral voice, numbers kept as written. */
  outcomes: string[];
  tech: string[];
  /** Who closed the deal. The E-Apaci sales manager closed 3 of the 14. */
  dealClosure: 'candidate' | 'sales-manager';
  /** What the candidate personally did. */
  own: string[];
  /** What other people did. */
  delegated: string[];
  /** Master profile line range. */
  source: string;
}

export interface Venture {
  ref: string;
  title: string;
  kind: 'venture' | 'product' | 'self-directed';
  period: string;
  /** Sortable ISO start month. */
  start: string;
  summary: string;
  outcomes: string[];
  tech: string[];
  /** What the candidate personally did. */
  own: string[];
  /** What other people did. */
  delegated: string[];
  source: string;
}

export interface Role {
  title: string;
  company: string;
  period: string;
  start: string;
  end: string;
  note: string;
  source: string;
}

/* ------------------------------------------------------------------ */
/* Contact                                                            */
/* ------------------------------------------------------------------ */

export const contact = {
  name: 'Muhammad Khairi bin Samsudin',
  shortName: 'Khairi',
  role: 'System Integration & IIoT Specialist',
  tagline: 'Bridging physical and digital silos to deliver real ROI.',
  phone: '+60142321969',
  email: 'khairisamsudin94@gmail.com',
  linkedin: 'https://www.linkedin.com/in/khairisam/',
  portfolio: 'https://khairisam.pages.dev/',
  location: 'Malaysia',
  source: 'master profile lines 63-69',
} as const;

/* ------------------------------------------------------------------ */
/* Experience, measured in years (master profile lines 1-19)          */
/* ------------------------------------------------------------------ */

export const headline = {
  totalEngineeringYears: 9.5,
  iotYears: 4.5,
  automationYears: 3.5,
  clientEngagements: 14,
  ownedEndToEnd: 11,
  /** The date the Master Profile carries, so a stale number cannot sit on the page. */
  asOf: '2026-12-07',
  source: 'master profile lines 1-19 and 103-114',
} as const;

/* ------------------------------------------------------------------ */
/* The 14 client engagements at E-Apaci Sdn Bhd                       */
/* ------------------------------------------------------------------ */

export const engagements: Engagement[] = [
  {
    ref: 'E-01',
    title: 'Real-time Temperature Monitoring Solution',
    group: 'facility',
    site: 'Plant 5 rollout, phase 1',
    period: 'Jul 2023 - Sep 2023',
    start: '2023-07',
    end: '2023-09',
    summary:
      'Operators recorded 181 heating zones by hand. I built the Modbus and Niagara layer that replaced the logbook.',
    outcomes: [
      'Removed 3 hours of manual data collection per shift, cutting operational headcount by 3 workers per day.',
      'Cut root cause troubleshooting for quality defects from 1 to 2 weeks down to a day.',
    ],
    tech: ['Modbus RTU', 'RS-485', 'JACE Controllers', 'Niagara Workbench', 'Niagara Historian', 'SMS Gateway'],
    dealClosure: 'sales-manager',
    own: [
      'Implemented the RS-485 network on Modbus RTU with JACE controllers.',
      'Developed the custom Niagara Workbench logic that aggregates Temperature PV and SP across all 181 zones, verifies PV tolerance, and triggers SMS and visual alarms.',
      'Built the web dashboard on Niagara Historian for real time and historical views.',
      'Commissioned on the live production floor beside the client operations team.',
    ],
    delegated: [
      'System architecture (RS-485, Modbus, JACE, Niagara topology) was specified by a certified Tridium System Integrator. I joined mid project to execute it.',
      'Physical RS-485 wiring across the 9 firing machines was done by a hardware installation and wiring vendor.',
    ],
    source: 'master profile lines 120-146',
  },
  {
    ref: 'E-02',
    title: 'Automated Manufacturing Data, Pressing Line phase 1',
    group: 'production',
    site: 'Pressing line',
    period: 'Oct 2023 - Nov 2023',
    start: '2023-10',
    end: '2023-11',
    summary:
      'No live view of 14 pressing machines. I designed the RS-485 network, the dashboard UX, and the Java logic behind yield and operator productivity.',
    outcomes: [
      'Automated 100% of the production data management and removed the manual reporting errors.',
      'Raised operator productivity by 50%. A 12 hour shift target was met in 8 hours, saving roughly 80 plus labor hours per operator each month.',
      'Raised daily production targets by 10% against the pre automation baseline and cut machine downtime by 15%.',
    ],
    tech: ['RS-485 Modbus RTU', 'JACE Controllers', 'Mitsubishi FX5 PLCs', 'Niagara Workbench', 'Custom Java', 'SQL Server'],
    dealClosure: 'sales-manager',
    own: [
      'Scoped the production floor visibility requirement for 14 pressing machines and acted as technical advisor.',
      'Planned the 28 PLC integration across 14 machines, the JACE architecture, the SQL to Niagara integration, and the dashboard UI.',
      'Designed the RS-485 network architecture, the dashboard UI including the downtime tracking module, and the SQL integration for active operator pairing.',
      'Performed the Modbus point mapping and address configuration on the JACE, configured JACE history sync to SQL, and developed the custom Java background programs for yield, output, and operator productivity.',
    ],
    delegated: [
      'Niagara programming and dashboard implementation followed my UI and UX design. A Niagara Tridium software vendor did the build.',
      'Mitsubishi FX5 PLC programming for Modbus was done by a PLC vendor.',
      'Physical wiring across 14 machines was done by a wiring vendor.',
    ],
    source: 'master profile lines 273-312',
  },
  {
    ref: 'E-03',
    title: 'Machine Status Monitoring Architecture',
    group: 'health',
    site: 'Firing line, 9 machines',
    period: 'Oct 2023',
    start: '2023-10',
    end: '2023-10',
    summary:
      'Obsolete PLCs and manual contactor wiring blocked a direct software hookup. I designed a 144 point relay retrofit that reads the legacy panels without touching them.',
    outcomes: [
      'Digitized legacy machine operations without halting production, across about 144 data points on 9 machines.',
      'Cut maintenance response time from several hours to under 5 minutes.',
      'Delivered the retrofit at half the cost of the PLC replacement the client had budgeted.',
    ],
    tech: ['Non-Invasive Relay Retrofitting', 'EasyIO BACnet Gateways', 'RS-485 Modbus RTU', 'JACE Controllers', 'Niagara Workbench', 'SMS Gateway'],
    dealClosure: 'candidate',
    own: [
      'Scoped the centralized machine status visibility requirement for 9 firing machines and closed the deal.',
      'Designed the 144 point relay retrofitting architecture, the EasyIO, BACnet and JACE integration plan, the Niagara UI layout, the fault detection alarm logic, and the SMS notification logic.',
      'Built the wiring schematic from machine alarm status to relay to EasyIO controller, and programmed the Niagara UI integration, the alarms, and the SMS logic.',
    ],
    delegated: [
      'The non-invasive relay retrofit approach and the BACnet integration approach were specified by a certified Tridium System Integrator as advisor.',
      'Wiring preparation, material fabrication, and the on-site relay installation were done by a wiring vendor.',
    ],
    source: 'master profile lines 557-598',
  },
  {
    ref: 'E-04',
    title: 'Automated Manufacturing Data, Honing Line phase 1',
    group: 'production',
    site: 'Honing line, 8 machines',
    period: 'Nov 2023 - Dec 2023',
    start: '2023-11',
    end: '2023-12',
    summary:
      'Breakage on $15 pieces was invisible. I engineered a 16 sensor proximity rig and the Java logic that compares input quantity against real physical output.',
    outcomes: [
      'Achieved 100% data automation on the honing line.',
      'Raised operator productivity by 50% and cut downtime by 15%, replicating the pressing line result.',
      'Uncovered $3,900 to $15,600 per month in previously undocumented product breakage, on a 24 hour, 6 day a week schedule.',
    ],
    tech: ['Niagara Workbench', 'RS-485 Modbus RTU', 'JACE Controllers', 'Mitsubishi FX5 PLCs', 'Proximity Sensors', 'Custom Java'],
    dealClosure: 'sales-manager',
    own: [
      'Scoped the honing line visibility and breakage tracking requirement and acted as technical advisor.',
      'Designed the physical sensor holders, developed the electrical schematics, and engineered the 16 proximity sensor breakage tracking system.',
      'Integrated 8 PLCs into JACE controllers over RS-485 Modbus RTU and wrote the custom Java backend logic that compares SQL input quantity against the proximity sensor output.',
    ],
    delegated: [
      'Sensor holder fabrication followed my design and was done by a manufacturing vendor.',
      'Sensor installation and wiring to the digital input controller was done by a wiring and installation vendor.',
      'Niagara programming and dashboard implementation was done by a Niagara Tridium software vendor.',
      'Mitsubishi FX5 PLC programming for Modbus was done by a PLC vendor.',
    ],
    source: 'master profile lines 432-472',
  },
  {
    ref: 'E-05',
    title: 'Automated Manufacturing Data, Pressing Line phase 2',
    group: 'production',
    site: 'Pressing line',
    period: 'Jan 2024 - Feb 2024',
    start: '2024-01',
    end: '2024-02',
    summary:
      'The sensors only gave digital signals and safety compliance was a paper routine. I added Modbus temperature and pressure data and a 10 minute HMI acknowledgement log.',
    outcomes: [
      'Moved maintenance from reactive to proactive through real time temperature and pressure data.',
      'Moved operator to machine coverage from one operator per machine to one operator for two machines, a 50% headcount reduction per machine, with hours flexed to 8 to 12 a day and 5 to 6 days a week by customer demand.',
      'Gave QA and QC root cause tracing plus per product settings, and gave managers decisions straight off the dashboard.',
    ],
    tech: ['RS-485 Modbus RTU', 'Smart Temperature and Pressure Sensors', 'PLC Data Extraction', 'Niagara Workbench'],
    dealClosure: 'candidate',
    own: [
      'Scoped the granular temperature and pressure requirement and the safety compliance enforcement requirement, and closed the deal.',
      'Planned the sensor selection, the Niagara upgrade approach, and the dynamic UI.',
      'Designed the Niagara upgrade for high resolution numerical data with visual out of spec alarms, the dynamic colour coded UI, and the reporting module that logs operator response times.',
      'Sourced the Modbus RS-485 capable temperature controllers and pressure sensors, set up the new devices, and programmed the Niagara extraction and reporting logic.',
    ],
    delegated: ['The physical sensor swap and wiring swap was done by an internal technician.'],
    source: 'master profile lines 316-351',
  },
  {
    ref: 'E-06',
    title: 'Automated Manufacturing Data, Honing Line phase 2',
    group: 'production',
    site: 'Honing line',
    period: 'Jun 2024 - Jul 2024',
    start: '2024-06',
    end: '2024-07',
    summary:
      'A full controller replacement had poor ROI. I designed a parallel PT100 and pressure sensor network and the SQL cross reference that catches bad pressure settings.',
    outcomes: [
      'Delivered the parallel sensor system at a 50% cost reduction against the proposed legacy controller replacement.',
      'Eliminated nearly 99% of product scrap caused by incorrect machine pressure settings.',
      'Shifted the line from reactive troubleshooting to predictive maintenance on pumps and heaters.',
    ],
    tech: ['Niagara Workbench', 'PT100 Temperature Sensors', 'Modbus RTU Pressure Sensors', 'Analog Input Controllers', 'SQL Server'],
    dealClosure: 'candidate',
    own: [
      'Scoped the temperature and pressure telemetry requirement and the material profile cross referencing requirement, and closed the deal.',
      'Planned the parallel sensor network as a value engineering alternative to controller replacement.',
      'Designed the parallel sensor network architecture, the Niagara backend logic changes for material profile cross referencing, and the live telemetry and trend graphs.',
      'Integrated the PT100 sensors with the analog input controllers and modified the existing Niagara backend logic and threshold alarms.',
    ],
    delegated: [
      'The original Niagara backend logic baseline was implemented by a Niagara Tridium software vendor.',
      'Piping modification, pressure sensor wiring, and on-site sensor installation were done by installation and wiring vendors.',
    ],
    source: 'master profile lines 476-514',
  },
  {
    ref: 'E-07',
    title: 'Intelligent Air Conditioning System for Energy Reduction',
    group: 'facility',
    site: 'Factory, 11 AC units',
    period: 'Oct 2024 - Nov 2024',
    start: '2024-10',
    end: '2024-11',
    summary:
      'Operators switched on every AC unit regardless of occupancy. I built the Niagara switching logic and the predictive maintenance layer behind it.',
    outcomes: [
      'Achieved a 10 to 15% reduction in monthly AC energy consumption against the pre automation baseline.',
      'Cut AC maintenance costs by 10% against the prior reactive maintenance baseline.',
      'Minimised AC downtime through predictive maintenance alerts.',
    ],
    tech: ['Mitsubishi FX5 PLC', 'Niagara Workbench', 'JACE Controllers', 'RS-485', 'Modbus RTU', 'HMI Programming'],
    dealClosure: 'candidate',
    own: [
      'Scoped the AC automation requirement for 11 factory AC units with the client and closed the deal.',
      'Planned the AC control logic, the 3 new temperature and humidity sensors, and the Niagara to Mitsubishi FX5 PLC integration.',
      'Defined the high level AC switching logic and the predictive maintenance logic, designed the wiring schematic with a manual and auto override, and designed the dashboard for energy managers.',
      'Programmed Niagara as the switching backbone, built the running hours and temperature tracking that drives predictive maintenance, and wrote the user manuals and wiring diagrams.',
      'Tested the PLC and Niagara integration jointly with the PLC vendor and modified the HMI screens during testing.',
    ],
    delegated: [
      'PLC ladder logic implementation and verification was done by a PLC programming vendor.',
      'Wiring fabrication followed my schematic and was done by an electrical installation vendor.',
      'On-site installation of the 3 new temperature and humidity sensors was done by an electrical installation vendor.',
    ],
    source: 'master profile lines 150-187',
  },
  {
    ref: 'E-08',
    title: 'Predictive Vibration Monitoring Prototype',
    group: 'health',
    site: 'Firing line, single pusher',
    period: 'Aug 2025 - Sept 2025',
    start: '2025-08',
    end: '2025-09',
    summary:
      'A pneumatic pusher was toppling product stacks in the furnace. I set the threshold algorithm and the baseline that tells a pusher fault from a conveyor fault.',
    outcomes: [
      'Saved $300 to $1,200 in scrapped materials per caught vibration anomaly by catching the fault before the stack crashed.',
      'Isolated the fault origin, pusher versus roller conveyor, through live telemetry.',
      'Moved the client from passive reactive repairs to data driven predictive maintenance.',
    ],
    tech: ['Modbus RTU Vibration Sensors', 'EasyIO Gateway', 'BACnet', 'Niagara Workbench', 'SMS Gateway'],
    dealClosure: 'candidate',
    own: [
      'Scoped the single pusher vibration monitoring prototype and closed the deal.',
      'Planned the sensor selection, the multi week baseline establishment window, and the EasyIO gateway with BACnet routing.',
      'Designed the threshold monitoring algorithm, including flashing visual alarm plus SMS when the pusher jerks more than twice in one cycle, and designed the sensor mounting location.',
      'Mounted the Modbus RTU vibration sensor on the pusher mechanism and logged several weeks of telemetry to set the baseline.',
    ],
    delegated: [],
    source: 'master profile lines 602-635',
  },
  {
    ref: 'E-09',
    title: 'Automated Manufacturing Data, Pressing Line phase 3, SlitLine Program',
    group: 'production',
    site: 'Pressing line',
    period: 'Dec 2025 - Jan 2026',
    start: '2025-12',
    end: '2026-01',
    summary:
      'Quality staff missed per shift material measurements. I built a SQL poller that writes a halt command over Modbus when the data is not entered.',
    outcomes: [
      'Enforced 100% compliance with the quality control procedures.',
      'Enabled early defect detection at the pressing stage, or a fast root cause trace back to the upstream casting machine.',
      'Kept critical business equipment in top operational condition.',
    ],
    tech: ['Niagara Workbench', 'Microsoft SQL Server', 'RS-485 Modbus RTU'],
    dealClosure: 'candidate',
    own: [
      'Scoped the QC compliance enforcement requirement and closed the deal.',
      'Planned the SlitLine approach: SQL polling plus an RS-485 Modbus write to halt the machine.',
      'Designed and programmed the continuous SQL polling, the fixed hour operational buffer for shift changes and holidays, and the RS-485 Modbus write command to the PLCs.',
    ],
    delegated: [],
    source: 'master profile lines 355-388',
  },
  {
    ref: 'E-10',
    title: 'Real-time Temperature and Machine Status Expansion',
    group: 'facility',
    site: 'Plant 6 rollout, phase 2',
    period: 'Feb 2026 - Mar 2026',
    start: '2026-02',
    end: '2026-03',
    summary:
      'Plant 6 carried 287 temperature controllers across 13 machines on a fragile Wi-Fi and BACnet mix. I consolidated it onto one Modbus RTU network with multi port hubs.',
    outcomes: [
      'Removed 4.5 hours of manual data collection per shift at Plant 6, cutting client OPEX by 3 workers per day.',
      'Raised system uptime by removing the Wi-Fi dependent communication dropouts.',
      'Cut troubleshooting time by isolating faults to specific machines.',
      'Upgraded the SMS gateway to an automated WhatsApp alert system for immediate stakeholder notification.',
    ],
    tech: ['Modbus RTU', 'RS-485 Multi-port Hubs', 'Python', 'SQL Server', 'Niagara Workbench', 'WhatsApp API'],
    dealClosure: 'candidate',
    own: [
      'Scoped the Plant 6 expansion requirement for 287 temperature controllers across 13 machines and closed the deal.',
      'Planned the multi port hub network, the Niagara and Modbus consolidation, and the WhatsApp integration.',
      'Architected the fault tolerant RS-485 network on multi port hubs and designed the consolidated Niagara and Modbus architecture that merges temperature and machine status onto a single Modbus RTU network.',
      'Configured the Niagara and Modbus setup for the consolidated architecture and engineered the Python script that queries Niagara alarms from SQL and pushes WhatsApp alerts.',
    ],
    delegated: ['Physical wiring and the on-site multi port hub installation, plus the Plant 5 retrofit hub work, was done by a wiring vendor.'],
    source: 'master profile lines 191-227',
  },
  {
    ref: 'E-11',
    title: 'Predictive Vibration Monitoring Scaling',
    group: 'health',
    site: 'Firing line, multi sensor',
    period: 'Apr 2026 - May 2026',
    start: '2026-04',
    end: '2026-05',
    summary:
      'A fan pump failure had bent a machine frame and taken the line offline for 3 weeks. I extended vibration monitoring to 5 points on that machine and wired it to WhatsApp.',
    outcomes: [
      'Raised the alarm channel to WhatsApp so a threshold breach reaches the maintenance team immediately.',
      'Caught the exhaust fan pump by predictive service before structural damage, preventing a repeat of the historical 3 week shutdown.',
      'Moved maintenance from reactive to fully data driven predictive.',
    ],
    tech: ['Modbus RTU Vibration Sensors', 'JACE Controllers', 'Niagara Workbench', 'WhatsApp API'],
    dealClosure: 'candidate',
    own: [
      'Scoped the multi sensor expansion for 5 Modbus RTU vibration sensors on the high risk firing machine and closed the deal.',
      'Planned the sensor placement across 5 spots, the network architecture, and the team coordination.',
      'Designed the multi sensor architecture, the Niagara UI and trending views, and the WhatsApp API alerting integration, then built that integration.',
    ],
    delegated: [
      'Pre fabrication of mounting brackets, cables, and terminal blocks followed my design and was done by a wiring vendor.',
      'The Niagara UIs and historical trending views were built from my design by a junior engineer.',
    ],
    source: 'master profile lines 639-676',
  },
  {
    ref: 'E-12',
    title: 'Automated Heat Curve Validation System',
    group: 'health',
    site: 'Firing lines, 22 machines',
    period: 'May 2026',
    start: '2026-05',
    end: '2026-05',
    summary:
      'A wrong temperature set point took 1 to 2 weeks to find. I wrote the validation algorithm that compares the authorised heat curve against what the operator entered.',
    outcomes: [
      'Removed the 1 to 2 week error detection lag with immediate alerts during material changeovers.',
      'Reduced defective product output by 95% against the pre validation baseline.',
      'Prevented $50,000 to $80,000 of revenue loss per incident.',
    ],
    tech: ['Custom Java', 'SQL Server', 'Niagara Workbench'],
    dealClosure: 'candidate',
    own: [
      'Scoped the heat curve validation requirement and closed the deal.',
      'Planned the Java program architecture, the SQL fetch strategy, the validation algorithm, and the dashboard.',
      'Designed the dashboard with material selection controls and a dynamic yellow and red early warning system, and designed the live PV monitoring logic.',
      'Developed the Java program that fetches more than 20 heat curve profiles from SQL, wrote the validation algorithm that compares the authorised profile against the operator entered set point, and implemented the live PV monitoring.',
    ],
    delegated: ['The dashboard UI was scaled across all 22 production machines by a junior engineer, after my live validation passed.'],
    source: 'master profile lines 680-716',
  },
  {
    ref: 'E-13',
    title: 'Digital Energy Monitoring and Dashboard',
    group: 'facility',
    site: 'Plant 5, pilot',
    period: 'May 2026',
    start: '2026-05',
    end: '2026-05',
    summary:
      'A technician read an analog meter by hand every morning at 6am and typed it into Excel. I specified the meter swap and built the 6am capture and the month end report.',
    outcomes: [
      'Removed about 5 minutes of manual reading and Excel entry per day, roughly 30 hours per year.',
      'Replaced inconsistent manual readings with automated timestamped 6am snapshots.',
      'Let the technician and the supervisor spot anomalous consumption from the bar graph.',
      'Added an automated end of month CSV email report to the supervisor.',
    ],
    tech: ['Schneider PM2230 Digital Meter', 'RS-485', 'Modbus RTU', 'JACE Controller', 'Niagara Workbench', 'SQL Server'],
    dealClosure: 'candidate',
    own: [
      'Scoped the digital energy monitoring pilot for a single firing machine on Plant 5 and closed the deal.',
      'Planned the analog to Schneider PM2230 meter swap, the Modbus integration, and the dashboard and reporting approach.',
      'Configured the PM2230 for Modbus, tapped the existing RS-485 Modbus RTU network feeding the JACE, and configured the Niagara schedule that pulls and stores energy data in SQL at 6am daily.',
      'Engineered the dashboard with a daily table and a bar graph, and built the program that exports the monthly report table to CSV and emails it to the supervisor.',
    ],
    delegated: [
      'The physical meter swap from analog to Schneider PM2230 was done by an electrical contractor.',
      'A junior engineer replicated the meter setup, ran the Niagara program, and rolled out the dashboard from my design.',
    ],
    source: 'master profile lines 229-267',
  },
  {
    ref: 'E-14',
    title: 'Automated Manufacturing Data, Pressing Line phase 4, CMMS Routine Check Enforcement',
    group: 'production',
    site: 'Pressing line, 14 machines',
    period: 'Jun 2026',
    start: '2026-06',
    end: '2026-06',
    summary:
      'Only about 30% of scheduled maintenance routines were being completed. I built the polling logic that joins the asset table to the CMMS timestamps and halts the machine past the deadline.',
    outcomes: [
      'Raised preventive maintenance compliance from about 30% to 100% across all 14 press machines.',
    ],
    tech: ['Niagara Workbench', 'Microsoft SQL Server', 'RS-485 Modbus RTU', 'Mitsubishi FX5 PLC', 'Mitsubishi HMI'],
    dealClosure: 'candidate',
    own: [
      'Scoped the CMMS routine check enforcement requirement across 9 maintenance intervals and 14 press machines, and closed the deal.',
      'Planned the 9 interval enforcement pattern, the warning window logic, and the Niagara to Mitsubishi integration.',
      'Designed the polling logic that joins the asset table for each machine UID and queries the CMMS timestamp table for the matching interval.',
      'Designed the warning logic, a blinking yellow visual alert with windows from 6 hours to 2 days depending on the interval, and the deadline exceeded halt logic over the RS-485 Modbus write path.',
    ],
    delegated: [
      'The M coil design specification for 2 new registers and the HMI display logic were specified by me and built by the Mitsubishi PLC vendor.',
      'A junior engineer rolled out the program per machine under my review.',
    ],
    source: 'master profile lines 392-428',
  },
];

/* ------------------------------------------------------------------ */
/* The failure and recovery inside two of those 14 engagements         */
/* ------------------------------------------------------------------ */

export const incident = {
  title: 'JACE Controller Overload and Architecture Split',
  period: 'Oct 2023 - Dec 2023',
  group: 'production',
  problem:
    'The first phase JACE configuration had to carry about 128 devices and roughly 300 data points while also running the Modbus polling, the Java yield and productivity logic, the scheduling, and the dashboard from the same controller. The system crashed after 3 days in production. Client production continued throughout, but visibility was lost.',
  fix: [
    'I captured a load profile from the controller and located where the work was actually concentrated.',
    'I split the architecture so the JACE only does Modbus polling and data writes, and moved all processing and the dashboard to the server.',
    'I grouped the points by the rate each point actually needed to be read: fast, medium, and slow. Most points only needed one read per shift and were being read at live process data rate.',
  ],
  results: [
    'Stopped the recurring JACE crash after 3 days in production.',
    'Recovered full production floor visibility without halting the client production line.',
    'Reduced traffic on the shared RS-485 bus because polling no longer competed with production traffic.',
    'Established the tiered polling principle that carried into later projects, including the tiered CMMS maintenance polling.',
  ],
  note:
    'This is a failure and a recovery recorded inside Pressing Line phase 1 and Honing Line phase 1. It is not a fifteenth client project.',
  source: 'master profile lines 518-551',
} as const;

/* ------------------------------------------------------------------ */
/* The commercial product. Not a client engagement.                   */
/* ------------------------------------------------------------------ */

export const product: Venture = {
  ref: 'P-01',
  title: 'Energy Eye',
  kind: 'product',
  period: 'Jul 2024 - Jul 2025',
  start: '2024-07',
  summary:
    'An E-Apaci commercial IoT product, not a client engagement. I ran it end to end as lead Project Manager and technical liaison.',
  outcomes: [
    'Field testing and direct customer feedback disproved the B2C residential product market fit. Catching that early prevented further sunk costs.',
    'I presented the findings to the executive team and guided the transition to a high value B2B focus on retail outlets, factories, and hotels, applying Lean Startup methodology.',
    'The field installations drove hardware packaging iterations on sensor alignment, casing clips, and reset button accessibility.',
  ],
  tech: ['Custom PCB Hardware', 'Sigfox', 'e-SIM', 'MySQL', 'PHP', 'React Native', 'Power BI'],
  own: [
    'Designed the end to end product architecture from the optical utility meter pulse capture through the Sigfox and e-SIM uplink and the cloud database to the React Native mobile app and the web platform.',
    'Designed the low cost, non intrusive hardware requirement so the node could sit on a live utility meter without disrupting the site, and designed the telemetry behaviour.',
    'Designed the user journey and the initial visual designs for the mobile app and the web platform, then instructed the software vendor on deriving kWh metrics from the raw meter pulses.',
    'Worked with the firmware engineer on the telemetry cadence: 15 minute sensor reads and 3 hour cloud uploads on the first version, then at least hourly for critical environment deployments.',
    'Personally conducted the field installations at customer sites as on-site researcher and field deployment lead, and ran the field validation.',
  ],
  delegated: [
    'The custom PCB schematic and layout for the optical pulse capture node was specified by me and built by a hardware engineering partner.',
    'The node hardware, the firmware, and the custom PCB fabrication were owned by the hardware engineering partner.',
    'All application and back end code, including the React Native app, the PHP back end, and the MySQL database, was owned by a software development vendor.',
  ],
  source: 'master profile lines 722-747',
};

/* ------------------------------------------------------------------ */
/* Personal ventures                                                  */
/* ------------------------------------------------------------------ */

const ventureList: Venture[] = [
  {
    ref: 'V-04',
    title: 'Autonomous Aquaculture Monitoring System',
    kind: 'venture',
    period: 'Jul 2021 - Nov 2022',
    start: '2021-07',
    summary:
      'Lead Engineer of Operations and Development at Precision Agriculture Robotics. I took a low cost water sensor from prototype to a commercial product.',
    outcomes: [
      'Deployed a solar powered floating IoT architecture that ran through a full 4 month shrimp production cycle.',
      'Zero manual intervention or maintenance during that production cycle.',
      'Gave farmers continuous real time dissolved oxygen, pH, and temperature data for proactive decisions.',
    ],
    tech: ['Arduino Mini Pro', 'C++', 'LoRa', 'Raspberry Pi', 'Python', '4G Cellular', 'Solar and Battery', 'UV Anti-Fouling'],
    own: [
      'Designed the deployment scale updates: sensor drift compensation, data validation, and the floating mechanism update for shrimp farm conditions.',
      'Developed the drift compensation algorithm layered on the existing C++ node firmware and Python base station script.',
      'Engineered the data preprocessing that turned raw environmental sensor data into clean usable data.',
      'Deployed the floating IoT architecture on the shrimp farm, including hardware mounting, node commissioning, and base station setup.',
    ],
    delegated: [
      'PCB schematic iterations followed my spec and were done by an external PCB design vendor.',
      'An internal software engineer trained the machine learning models and built the client facing dashboard from the cleaned data.',
      'An internal hardware engineer authored the PCB schematic and reviewed circuit changes.',
    ],
    source: 'master profile lines 758-785',
  },
  {
    ref: 'V-01',
    title: 'Low-Cost Aquaculture Sensor Development',
    kind: 'venture',
    period: 'Jul 2017 - Dec 2019',
    start: '2017-07',
    summary:
      'Operation and R&D Engineer at Precision Agriculture Robotics. I designed a water quality sensor local shrimp farmers could actually afford.',
    outcomes: [
      'Delivered a functional prototype 75% cheaper than the existing market alternatives.',
      'Sustained a full 4 month production cycle without manual maintenance.',
      'Laid the technical foundation for the 2021 commercial rollout.',
    ],
    tech: ['Arduino', 'C++', 'LoRa Telemetry', 'Solar Power', 'UV Anti-Fouling', 'Low-Power Sleep'],
    own: [
      'Designed the cost effective sensor architecture end to end: sensor selection for dissolved oxygen, pH, and temperature, a 15 minute wake cycle, an acknowledgment based LoRa protocol, a solar powered battery system, and the UV self cleaning mechanism concept.',
      'Developed the C++ Arduino firmware, wired the solar powered battery system, and wrote the UV self cleaning control firmware.',
      'Ran the lab validation for sensor accuracy, solar autonomy, and UV anti fouling effectiveness, then field tested the prototype.',
    ],
    delegated: [],
    source: 'master profile lines 796-817',
  },
  {
    ref: 'V-02',
    title: 'Autonomous Drone System for Plantation and Aquaculture Monitoring',
    kind: 'venture',
    period: 'Jul 2017 - Dec 2019',
    start: '2017-07',
    summary:
      'Co-developed at Precision Agriculture Robotics with the company co-founder and one other engineer. I flew it and built the ground side.',
    outcomes: [
      'Achieved 45 minute autonomous flight times and reliably ran automated data collection flights twice daily.',
      'Gave plantation managers rapid disease monitoring data instead of manual inspection across large palm oil plantations.',
      'Let shrimp farmers verify paddle wheel aerator placement for sludge gathering and oxygen distribution.',
    ],
    tech: ['Pixhawk', 'ArduPilot', 'Raspberry Pi', 'Multispectral RGB and NoIR', 'Sonar', 'Solar Docking Station', '4G Cellular'],
    own: [
      'Performed PID tuning and mission setup on the Pixhawk and ArduPilot platform.',
      'Developed the ground control station for mission planning and real time monitoring.',
      'Engineered the solar powered Raspberry Pi docking station software, including the physical contact charging landing gear control logic and the 4G data uploads.',
      'Assembled the drone hardware from scratch and integrated the sonar sensor for the precision landing logic.',
    ],
    delegated: [
      'The co-founder initialised the Pixhawk platform, fabricated the RGB and NoIR multispectral payload, and authored the flight controller integration software.',
      'A second engineer built the physical docking station hardware, helped improve the docking sequence, and supported the field deployment.',
    ],
    source: 'master profile lines 821-845',
  },
  {
    ref: 'V-03',
    title: 'SK3 Kyodai Sdn Bhd, self-service laundry',
    kind: 'venture',
    period: 'Oct 2018 - Dec 2021',
    start: '2018-10',
    summary:
      'Co-founded and operated a self-service laundry at a local university. I owned the operation end to end across 4 stack washer-dryer units.',
    outcomes: [
      'Ran 4 stack washer-dryer units with 3 maintenance staff and university students on customer support.',
      'Cut operational cost by 50% against the prior external contractor model.',
      'Drove the initial loan to full repayment within three years.',
    ],
    tech: ['QuickBooks', 'Bank feed integration', 'Onboarding checklist', 'Maintenance procedures'],
    own: [
      'Secured the contract, designed the facility, sourced the units and vendor quotes, ran the installation, put in the payment system, and handled warranty and service.',
      'Trained the 3 maintenance staff and hired on-site university students for customer support.',
      'Implemented the daily cleaning and bi-annual maintenance schedules.',
      'Authored the onboarding checklist for new staff and the maintenance and troubleshooting procedures, so the operating knowledge was transferable rather than person dependent.',
      'Supported the financial operation on an as-needed basis: categorising bank notified transactions, occasional P&L reviews, occasional transaction entry and reconciliation.',
    ],
    delegated: ['The co-founder owned the day to day QuickBooks work: bank reconciliation, transaction entry, and regular QuickBooks monitoring.'],
    source: 'master profile lines 899-901',
  },
  {
    ref: 'V-05',
    title: 'Developer Tooling and Agentic Workflow',
    kind: 'self-directed',
    period: 'Dec 2025 - Present',
    start: '2025-12',
    summary:
      'Self-directed work on my own tooling, run alongside the job at E-Apaci. No client, no vendor, no internal team.',
    outcomes: [
      'Agent completion reaches my phone, so a long agent run no longer needs me waiting at the terminal.',
      'The personal dotfiles configuration is validated in a live environment by the GitHub Actions workflow instead of by hand.',
      'Every change passes the linter, the formatter, the comment check, and the logic tests before it lands.',
      'The resume workflow runs the same loop over my own profile and raised my productivity.',
    ],
    tech: ['TypeScript', 'Node.js', 'GitHub Actions', 'Pi agent'],
    own: [
      'Grilled each requirement before writing anything, turned the answers into a spec, and cut the spec into tickets.',
      'Wrote the Pi agent extensions in TypeScript on Node.js to deliver a notification to my phone when the agent completes its work.',
      'Built the GitHub Actions workflow that validates the personal dotfiles configuration against a live environment.',
      'Built the resume workflow that selects and drafts the work that matches my experience and capability.',
    ],
    delegated: [],
    source: 'master profile lines 865-893',
  },
];

/** The personal ventures, in chronological order. */
export const ventures: Venture[] = ventureList.sort((a, b) => a.start.localeCompare(b.start));

/* ------------------------------------------------------------------ */
/* Career, education, languages                                       */
/* ------------------------------------------------------------------ */

export const roles: Role[] = [
  {
    title: 'System Integration Engineer',
    company: 'E-Apaci Sdn Bhd',
    period: 'Jul 2023 - Present',
    start: '2023-07',
    end: '',
    note: '14 client engagements. I owned the full pre-sales to delivery lifecycle on 11 of them. On the other 3, the E-Apaci sales manager handled deal closure.',
    source: 'master profile lines 103-114',
  },
  {
    title: 'Lead Engineer of Operations and Development',
    company: 'Precision Agriculture Robotics Sdn Bhd',
    period: 'Jul 2021 - Nov 2022',
    start: '2021-07',
    end: '2022-11',
    note: 'Directed end to end product development and operations for a novel aquaculture IoT sensor, from prototype to a market ready commercial product.',
    source: 'master profile lines 751-754',
  },
  {
    title: 'Operation and R&D Engineer',
    company: 'Precision Agriculture Robotics Sdn Bhd',
    period: 'Jul 2017 - Dec 2019',
    start: '2017-07',
    end: '2019-12',
    note: 'Autonomous drone systems and early stage IoT water monitoring for harsh and remote agricultural environments.',
    source: 'master profile lines 789-792',
  },
  {
    title: 'Intern',
    company: 'Jecmetal Industries Sdn Bhd',
    period: 'Jun 2016 - Sept 2016',
    start: '2016-06',
    end: '2016-09',
    note: 'Hands-on experience in a fast paced manufacturing environment, contributing to process optimisation and cost reduction.',
    source: 'master profile lines 849-852',
  },
];

export const education = {
  university: 'Universiti Putra Malaysia',
  degree: 'Bachelor of Engineering (Hons), Aerospace Engineering',
  year: '2017',
  cgpa: '3.39 / 4.00',
  source: 'master profile lines 905-910',
} as const;

export const languages = [
  { name: 'Malay', level: 'Native' },
  { name: 'English', level: 'Proficient' },
] as const;

/* ------------------------------------------------------------------ */
/* Skill groups (master profile lines 73-81)                          */
/* ------------------------------------------------------------------ */

export const skillGroups = [
  {
    label: 'Programming',
    items: ['C++', 'Python', 'Java', 'JavaScript', 'SQL', 'PHP', 'React Native'],
  },
  {
    label: 'Industrial and building automation',
    items: [
      'Niagara Workbench',
      'Modbus RTU',
      'RS-485',
      'BACnet',
      'JACE Controllers',
      'Mitsubishi FX5 PLC',
      'Mitsubishi HMI',
      'EasyIO',
    ],
  },
  {
    label: 'IoT systems',
    items: ['Sensor to cloud', 'LoRa', 'Sigfox', 'e-SIM', '4G Cellular', 'PID Tuning', 'Raspberry Pi', 'Arduino'],
  },
  {
    label: 'Databases and visualisation',
    items: ['Microsoft SQL Server', 'MySQL', 'Niagara Historian', 'Power BI', 'Interactive Dashboards'],
  },
  {
    label: 'Hardware and sensors',
    items: [
      'Solar Power Integration',
      'Electronic Circuit Design',
      'Modbus RTU Sensors',
      'PT100',
      'Vibration Sensors',
      'Wiring Design',
      'UV Anti-Fouling',
      'Sonar',
    ],
  },
  {
    label: 'Developer tooling',
    items: ['TypeScript', 'Node.js', 'GitHub Actions', 'Pi agent'],
  },
] as const;

/* ------------------------------------------------------------------ */
/* Group metadata for the index views                                 */
/* ------------------------------------------------------------------ */

export const groups: { key: GroupKey; label: string; blurb: string }[] = [
  {
    key: 'facility',
    label: 'Facility monitoring',
    blurb: 'Plant wide temperature, energy, and AC control.',
  },
  {
    key: 'production',
    label: 'Production automation',
    blurb: 'Pressing and honing line data, compliance, and maintenance.',
  },
  {
    key: 'health',
    label: 'Equipment health',
    blurb: 'Machine status, vibration, and heat curve validation.',
  },
];

/** All engagements in chronological order. */
export const chronological = [...engagements].sort((a, b) => a.start.localeCompare(b.start));

/**
 * The engagements the home page leads with.
 *
 * The audience is a hiring manager, so the selection shows a range of
 * outcomes and coverage rather than only the largest numbers. E-04 is the
 * money case, E-12 the strongest single outcome, E-07 the energy case,
 * E-10 and E-13 the scale cases, and E-14 the reliability case.
 *
 * The full record of all 14 lives behind the /cv link.
 */
export const CURATED_REFS = ['E-04', 'E-12', 'E-07', 'E-10', 'E-14', 'E-13'] as const;

/** The curated engagements, in chronological order. */
export const curatedEngagements: Engagement[] = CURATED_REFS.map((ref) => {
  const found = engagements.find((item) => item.ref === ref);
  if (!found) throw new Error(`Curated ref ${ref} is not a client engagement.`);
  return found;
}).sort((a, b) => a.start.localeCompare(b.start));

export const yearsOfPractice = [
  { years: 9.5, label: 'Engineering since 2017', since: '2017-07' },
  { years: 4.5, label: 'IoT systems', since: '2017-07' },
  { years: 3.5, label: 'Niagara and building automation', since: '2023-07' },
  { years: 3.5, label: 'PLC integration and configuration', since: '2023-07' },
  { years: 3.5, label: 'Industrial automation', since: '2023-07' },
  { years: 3.5, label: 'Pre-sales and client facing', since: '2023-07' },
  { years: 3.5, label: 'Field commissioning', since: '2023-07' },
  { years: 2.5, label: 'Drone and autonomous systems', since: '2017-07' },
  { years: 1, label: 'Developer tooling and agentic development', since: '2025-12' },
  { years: 0.2, label: 'HVAC and AC controls', since: '2024-10' },
];

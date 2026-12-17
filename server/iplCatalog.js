export const IPL_FRANCHISES = [
  { id: 'MI', name: 'Mumbai Indians', short: 'MI', color: '#005fa2', homeVenue: 'wankhede' },
  { id: 'CSK', name: 'Chennai Super Kings', short: 'CSK', color: '#d97706', homeVenue: 'chepauk' },
  { id: 'RCB', name: 'Royal Challengers Bengaluru', short: 'RCB', color: '#c81e1e', homeVenue: 'chinnaswamy' },
  { id: 'KKR', name: 'Kolkata Knight Riders', short: 'KKR', color: '#6d28d9', homeVenue: 'eden' },
  { id: 'SRH', name: 'Sunrisers Hyderabad', short: 'SRH', color: '#ea580c', homeVenue: 'wankhede' },
  { id: 'RR', name: 'Rajasthan Royals', short: 'RR', color: '#db2777', homeVenue: 'ahmedabad' },
  { id: 'DC', name: 'Delhi Capitals', short: 'DC', color: '#2563eb', homeVenue: 'eden' },
  { id: 'PBKS', name: 'Punjab Kings', short: 'PBKS', color: '#b91c1c', homeVenue: 'ahmedabad' },
  { id: 'GT', name: 'Gujarat Titans', short: 'GT', color: '#0f766e', homeVenue: 'ahmedabad' },
  { id: 'LSG', name: 'Lucknow Super Giants', short: 'LSG', color: '#0284c7', homeVenue: 'chepauk' },
];

export const IPL_VENUES = {
  wankhede: {
    id: 'wankhede',
    name: 'Wankhede Stadium, Mumbai',
    parScore: 192,
    paceFactor: 1.08,
    spinFactor: 0.88,
    dewChaseBoost: 0.08,
    boundaryCarry: 1.06,
    summary: 'Red-soil bounce, short square boundaries, heavy evening dew.',
  },
  chepauk: {
    id: 'chepauk',
    name: 'MA Chidambaram (Chepauk), Chennai',
    parScore: 163,
    paceFactor: 0.96,
    spinFactor: 1.35,
    dewChaseBoost: 0.01,
    boundaryCarry: 0.9,
    summary: 'Dry abrasive grip; wrist & finger spin dominates overs 7-16.',
  },
  chinnaswamy: {
    id: 'chinnaswamy',
    name: 'M Chinnaswamy, Bengaluru',
    parScore: 186,
    paceFactor: 1.04,
    spinFactor: 0.82,
    dewChaseBoost: 0.09,
    boundaryCarry: 1.15,
    summary: '920m altitude carry & 58m fences; spin gets punished.',
  },
  eden: {
    id: 'eden',
    name: 'Eden Gardens, Kolkata',
    parScore: 184,
    paceFactor: 1.05,
    spinFactor: 1.04,
    dewChaseBoost: 0.05,
    boundaryCarry: 1.04,
    summary: 'Balanced pace-bounce early with crisp batting track under lights.',
  },
  ahmedabad: {
    id: 'ahmedabad',
    name: 'Narendra Modi Stadium, Ahmedabad',
    parScore: 176,
    paceFactor: 1.06,
    spinFactor: 1.08,
    dewChaseBoost: 0.04,
    boundaryCarry: 0.96,
    summary: 'Large boundaries reward seamers & tactical middle-over bowling.',
  },
};

export const RETENTION_POOL = [
  // MI
  { id: 'r1', name: 'Jasprit Bumrah', team: 'MI', role: 'BOWL', nat: 'IND', country: 'India', ovr: 97, bat: 28, bowl: 98, pp: 95, death: 99, base: 18, capped: true, tag: 'Yorker Machine • Death 99' },
  { id: 'r2', name: 'Suryakumar Yadav', team: 'MI', role: 'BAT', nat: 'IND', country: 'India', ovr: 93, bat: 95, bowl: 12, pp: 88, death: 96, base: 14, capped: true, tag: '360° Strike Rate 168' },
  { id: 'r3', name: 'Hardik Pandya', team: 'MI', role: 'AR', nat: 'IND', country: 'India', ovr: 90, bat: 88, bowl: 84, pp: 78, death: 91, base: 14, capped: true, tag: 'MI Captain • Clutch Finisher + Seam' },
  { id: 'r4', name: 'Rohit Sharma', team: 'MI', role: 'BAT', nat: 'IND', country: 'India', ovr: 91, bat: 92, bowl: 15, pp: 94, death: 84, base: 16.3, capped: true, tag: 'Hitman • Powerplay Sixes' },
  { id: 'r5', name: 'Tilak Varma', team: 'MI', role: 'BAT', nat: 'IND', country: 'India', ovr: 88, bat: 89, bowl: 30, pp: 84, death: 87, base: 8, capped: true, tag: 'Left-Hand Middle-Order Anchor' },
  // CSK
  { id: 'r6', name: 'Ruturaj Gaikwad', team: 'CSK', role: 'BAT', nat: 'IND', country: 'India', ovr: 90, bat: 91, bowl: 10, pp: 90, death: 82, base: 18, capped: true, tag: 'CSK Captain • Classical Opener' },
  { id: 'r7', name: 'MS Dhoni', team: 'CSK', role: 'WK', nat: 'IND', country: 'India', ovr: 86, bat: 86, bowl: 10, pp: 65, death: 96, base: 4, capped: false, tag: 'Uncapped Rule • Iconic Finisher' },
  { id: 'r8', name: 'Ravindra Jadeja', team: 'CSK', role: 'AR', nat: 'IND', country: 'India', ovr: 90, bat: 82, bowl: 89, pp: 74, death: 88, base: 18, capped: true, tag: 'Chepauk Left-Arm Spin + Finisher' },
  { id: 'r9', name: 'Shivam Dube', team: 'CSK', role: 'AR', nat: 'IND', country: 'India', ovr: 87, bat: 89, bowl: 52, pp: 72, death: 90, base: 12, capped: true, tag: 'Spin Destroyer • Towering Sixes' },
  { id: 'r10', name: 'Matheesha Pathirana', team: 'CSK', role: 'BOWL', nat: 'OS', country: 'Sri Lanka', ovr: 89, bat: 15, bowl: 90, pp: 74, death: 95, base: 13, capped: true, tag: 'Slinga Yorker Death Specialist' },
  // RCB
  { id: 'r11', name: 'Virat Kohli', team: 'RCB', role: 'BAT', nat: 'IND', country: 'India', ovr: 95, bat: 96, bowl: 15, pp: 94, death: 88, base: 21, capped: true, tag: 'Chase Master • Orange Cap Icon' },
  { id: 'r12', name: 'Rajat Patidar', team: 'RCB', role: 'BAT', nat: 'IND', country: 'India', ovr: 87, bat: 89, bowl: 10, pp: 80, death: 86, base: 11, capped: true, tag: 'RCB Captain • Spin Crusher' },
  { id: 'r13', name: 'Yash Dayal', team: 'RCB', role: 'BOWL', nat: 'IND', country: 'India', ovr: 84, bat: 15, bowl: 85, pp: 86, death: 84, base: 5, capped: false, tag: 'Left-Arm Swing + Death Control' },
  // KKR
  { id: 'r14', name: 'Sunil Narine', team: 'KKR', role: 'AR', nat: 'OS', country: 'West Indies', ovr: 93, bat: 86, bowl: 93, pp: 95, death: 85, base: 12, capped: true, tag: 'Mystery Spin + PP Blitz' },
  { id: 'r15', name: 'Andre Russell', team: 'KKR', role: 'AR', nat: 'OS', country: 'West Indies', ovr: 91, bat: 90, bowl: 84, pp: 72, death: 95, base: 12, capped: true, tag: 'Death Six-Hitter' },
  { id: 'r16', name: 'Rinku Singh', team: 'KKR', role: 'BAT', nat: 'IND', country: 'India', ovr: 88, bat: 90, bowl: 10, pp: 72, death: 95, base: 13, capped: true, tag: 'Five-Sixes Finisher' },
  { id: 'r17', name: 'Varun Chakaravarthy', team: 'KKR', role: 'BOWL', nat: 'IND', country: 'India', ovr: 91, bat: 14, bowl: 92, pp: 80, death: 89, base: 12, capped: true, tag: 'Mystery Carrom & Leg-Spin' },
  { id: 'r18', name: 'Harshit Rana', team: 'KKR', role: 'BOWL', nat: 'IND', country: 'India', ovr: 85, bat: 24, bowl: 86, pp: 84, death: 87, base: 4, capped: false, tag: '145kph Hit-the-Deck Seam' },
  // SRH
  { id: 'r19', name: 'Pat Cummins', team: 'SRH', role: 'BOWL', nat: 'OS', country: 'Australia', ovr: 91, bat: 64, bowl: 91, pp: 87, death: 90, base: 18, capped: true, tag: 'SRH Captain • Clutch Pace' },
  { id: 'r20', name: 'Abhishek Sharma', team: 'SRH', role: 'AR', nat: 'IND', country: 'India', ovr: 89, bat: 91, bowl: 66, pp: 96, death: 78, base: 14, capped: true, tag: '200+ SR Powerplay Opener' },
  { id: 'r21', name: 'Travis Head', team: 'SRH', role: 'BAT', nat: 'OS', country: 'Australia', ovr: 92, bat: 94, bowl: 40, pp: 97, death: 82, base: 14, capped: true, tag: 'Powerplay Wrecking Ball' },
  { id: 'r22', name: 'Heinrich Klaasen', team: 'SRH', role: 'WK', nat: 'OS', country: 'South Africa', ovr: 93, bat: 95, bowl: 10, pp: 78, death: 97, base: 23, capped: true, tag: 'Spin Annihilator • 175+ SR' },
  { id: 'r23', name: 'Nitish Kumar Reddy', team: 'SRH', role: 'AR', nat: 'IND', country: 'India', ovr: 86, bat: 85, bowl: 74, pp: 78, death: 86, base: 6, capped: true, tag: 'Seam-Bowling Indian AR' },
  // RR
  { id: 'r24', name: 'Sanju Samson', team: 'RR', role: 'WK', nat: 'IND', country: 'India', ovr: 90, bat: 91, bowl: 10, pp: 90, death: 85, base: 18, capped: true, tag: 'RR Captain • WK Spin Hitter' },
  { id: 'r25', name: 'Yashasvi Jaiswal', team: 'RR', role: 'BAT', nat: 'IND', country: 'India', ovr: 91, bat: 92, bowl: 15, pp: 95, death: 80, base: 18, capped: true, tag: 'Lefty PP Destroyer' },
  { id: 'r26', name: 'Riyan Parag', team: 'RR', role: 'AR', nat: 'IND', country: 'India', ovr: 86, bat: 87, bowl: 62, pp: 76, death: 88, base: 14, capped: true, tag: 'No.4 Hitter + Part-Time Spin' },
  { id: 'r27', name: 'Dhruv Jurel', team: 'RR', role: 'WK', nat: 'IND', country: 'India', ovr: 84, bat: 85, bowl: 10, pp: 74, death: 86, base: 14, capped: true, tag: 'Cool-Headed WK Finisher' },
  { id: 'r28', name: 'Shimron Hetmyer', team: 'RR', role: 'BAT', nat: 'OS', country: 'West Indies', ovr: 86, bat: 88, bowl: 10, pp: 68, death: 93, base: 11, capped: true, tag: 'Lefty Death Finisher' },
  // DC
  { id: 'r29', name: 'Axar Patel', team: 'DC', role: 'AR', nat: 'IND', country: 'India', ovr: 90, bat: 82, bowl: 90, pp: 85, death: 84, base: 16.5, capped: true, tag: 'DC Captain • Left-Arm Spin + Float' },
  { id: 'r30', name: 'Kuldeep Yadav', team: 'DC', role: 'BOWL', nat: 'IND', country: 'India', ovr: 91, bat: 20, bowl: 93, pp: 78, death: 84, base: 13.25, capped: true, tag: 'Wrist-Spin Wicket Bank' },
  { id: 'r31', name: 'Tristan Stubbs', team: 'DC', role: 'WK', nat: 'OS', country: 'South Africa', ovr: 88, bat: 89, bowl: 42, pp: 75, death: 94, base: 10, capped: true, tag: '360° Finisher + WK' },
  { id: 'r32', name: 'Abishek Porel', team: 'DC', role: 'WK', nat: 'IND', country: 'India', ovr: 82, bat: 83, bowl: 10, pp: 85, death: 78, base: 4, capped: false, tag: 'Uncapped Lefty Keeper-Opener' },
  // PBKS
  { id: 'r33', name: 'Shashank Singh', team: 'PBKS', role: 'BAT', nat: 'IND', country: 'India', ovr: 85, bat: 87, bowl: 40, pp: 74, death: 91, base: 5.5, capped: false, tag: 'Clutch Finisher • Strike Rate 164' },
  { id: 'r34', name: 'Prabhsimran Singh', team: 'PBKS', role: 'WK', nat: 'IND', country: 'India', ovr: 83, bat: 85, bowl: 10, pp: 89, death: 74, base: 4, capped: false, tag: 'Fearless Powerplay WK Opener' },
  // GT
  { id: 'r35', name: 'Rashid Khan', team: 'GT', role: 'AR', nat: 'OS', country: 'Afghanistan', ovr: 94, bat: 76, bowl: 95, pp: 84, death: 93, base: 18, capped: true, tag: 'T20 GOAT Leg-Spinner' },
  { id: 'r36', name: 'Shubman Gill', team: 'GT', role: 'BAT', nat: 'IND', country: 'India', ovr: 91, bat: 92, bowl: 10, pp: 90, death: 84, base: 16.5, capped: true, tag: 'GT Captain • Classical Opener' },
  { id: 'r37', name: 'Sai Sudharsan', team: 'GT', role: 'BAT', nat: 'IND', country: 'India', ovr: 89, bat: 91, bowl: 10, pp: 88, death: 82, base: 8.5, capped: true, tag: 'Consistency Machine • Avg 48+' },
  { id: 'r38', name: 'Rahul Tewatia', team: 'GT', role: 'AR', nat: 'IND', country: 'India', ovr: 83, bat: 84, bowl: 64, pp: 65, death: 91, base: 4, capped: false, tag: 'Ice-Cold Last-Over Finisher' },
  // LSG
  { id: 'r39', name: 'Nicholas Pooran', team: 'LSG', role: 'WK', nat: 'OS', country: 'West Indies', ovr: 92, bat: 93, bowl: 10, pp: 84, death: 96, base: 21, capped: true, tag: 'Lefty Six-Machine • SR 178' },
  { id: 'r40', name: 'Ravi Bishnoi', team: 'LSG', role: 'BOWL', nat: 'IND', country: 'India', ovr: 87, bat: 18, bowl: 88, pp: 80, death: 82, base: 11, capped: true, tag: 'Googly Specialist • Quick Through Air' },
  { id: 'r41', name: 'Mayank Yadav', team: 'LSG', role: 'BOWL', nat: 'IND', country: 'India', ovr: 86, bat: 15, bowl: 88, pp: 89, death: 85, base: 11, capped: true, tag: '155kph Express Pace Sensation' },
  { id: 'r42', name: 'Ayush Badoni', team: 'LSG', role: 'BAT', nat: 'IND', country: 'India', ovr: 82, bat: 83, bowl: 45, pp: 74, death: 85, base: 4, capped: false, tag: 'Uncapped Middle-Order Finisher' },
];

export const AUCTION_POOL = [
  // M1 // MARQUEE SET 1
  { id: 'p1', set: 'M1 // MARQUEE 1', name: 'Rishabh Pant', role: 'WK', nat: 'IND', country: 'India', prev: 'LSG', base: 2.0, ovr: 93, bat: 92, bowl: 10, pp: 86, death: 94, stat1Lbl: 'SR', stat1: '151', stat2Lbl: 'AVG', stat2: '37.4', tag: 'X-Factor WK Captain • ₹27 Cr Record Buy' },
  { id: 'p2', set: 'M1 // MARQUEE 1', name: 'Shreyas Iyer', role: 'BAT', nat: 'IND', country: 'India', prev: 'PBKS', base: 2.0, ovr: 91, bat: 90, bowl: 10, pp: 82, death: 88, stat1Lbl: 'SR', stat1: '142', stat2Lbl: 'AVG', stat2: '35.6', tag: 'Title-Winning Captain • Spin Crusher' },
  { id: 'p3', set: 'M1 // MARQUEE 1', name: 'Jos Buttler', role: 'WK', nat: 'OS', country: 'England', prev: 'GT', base: 2.0, ovr: 92, bat: 94, bowl: 10, pp: 95, death: 89, stat1Lbl: 'SR', stat1: '149', stat2Lbl: 'AVG', stat2: '39.2', tag: 'Explosive Opener • Century Maker' },
  { id: 'p4', set: 'M1 // MARQUEE 1', name: 'Arshdeep Singh', role: 'BOWL', nat: 'IND', country: 'India', prev: 'PBKS', base: 2.0, ovr: 91, bat: 20, bowl: 92, pp: 91, death: 94, stat1Lbl: 'ECO', stat1: '8.3', stat2Lbl: 'DEATH', stat2: '94', tag: 'Left-Arm Swing + Death Yorker Specialist' },
  { id: 'p5', set: 'M1 // MARQUEE 1', name: 'Kagiso Rabada', role: 'BOWL', nat: 'OS', country: 'South Africa', prev: 'GT', base: 2.0, ovr: 90, bat: 30, bowl: 91, pp: 90, death: 90, stat1Lbl: 'ECO', stat1: '8.1', stat2Lbl: 'WKTS', stat2: '117', tag: 'Express Pace • Strike Bowler' },
  { id: 'p6', set: 'M1 // MARQUEE 1', name: 'Mitchell Starc', role: 'BOWL', nat: 'OS', country: 'Australia', prev: 'DC', base: 2.0, ovr: 90, bat: 32, bowl: 91, pp: 93, death: 88, stat1Lbl: 'PP', stat1: '93', stat2Lbl: 'PACE', stat2: '148k', tag: 'Playoff Monster • Left-Arm Thunderbolts' },
  { id: 'p7', set: 'M1 // MARQUEE 1', name: 'KL Rahul', role: 'WK', nat: 'IND', country: 'India', prev: 'DC', base: 2.0, ovr: 89, bat: 89, bowl: 10, pp: 87, death: 85, stat1Lbl: 'SR', stat1: '136', stat2Lbl: 'AVG', stat2: '45.4', tag: 'Consistent 550-Run Season Bank' },

  // M2 // MARQUEE SET 2
  { id: 'p8', set: 'M2 // MARQUEE 2', name: 'Yuzvendra Chahal', role: 'BOWL', nat: 'IND', country: 'India', prev: 'PBKS', base: 2.0, ovr: 91, bat: 12, bowl: 92, pp: 72, death: 86, stat1Lbl: 'ECO', stat1: '7.8', stat2Lbl: 'WKTS', stat2: '205', tag: 'IPL All-Time Leading Wicket Taker' },
  { id: 'p9', set: 'M2 // MARQUEE 2', name: 'Liam Livingstone', role: 'AR', nat: 'OS', country: 'England', prev: 'RCB', base: 2.0, ovr: 88, bat: 88, bowl: 78, pp: 78, death: 91, stat1Lbl: 'SR', stat1: '162', stat2Lbl: 'ECO', stat2: '8.4', tag: 'Monster Sixes + Dual Spin' },
  { id: 'p10', set: 'M2 // MARQUEE 2', name: 'David Miller', role: 'BAT', nat: 'OS', country: 'South Africa', prev: 'LSG', base: 1.5, ovr: 87, bat: 89, bowl: 10, pp: 70, death: 94, stat1Lbl: 'SR', stat1: '149', stat2Lbl: 'DEATH', stat2: '94', tag: 'Killer Miller • Ice-Cold Finisher' },
  { id: 'p11', set: 'M2 // MARQUEE 2', name: 'Mohammed Shami', role: 'BOWL', nat: 'IND', country: 'India', prev: 'SRH', base: 2.0, ovr: 91, bat: 22, bowl: 92, pp: 95, death: 87, stat1Lbl: 'ECO', stat1: '7.9', stat2Lbl: 'PP', stat2: '95', tag: 'Seam Position King • PP Wickets' },
  { id: 'p12', set: 'M2 // MARQUEE 2', name: 'Mohammed Siraj', role: 'BOWL', nat: 'IND', country: 'India', prev: 'GT', base: 2.0, ovr: 88, bat: 18, bowl: 89, pp: 91, death: 83, stat1Lbl: 'ECO', stat1: '8.4', stat2Lbl: 'PP', stat2: '91', tag: 'Fiery New-Ball Enforcer' },
  { id: 'p13', set: 'M2 // MARQUEE 2', name: 'Trent Boult', role: 'BOWL', nat: 'OS', country: 'New Zealand', prev: 'MI', base: 2.0, ovr: 90, bat: 25, bowl: 91, pp: 96, death: 84, stat1Lbl: 'ECO', stat1: '8.0', stat2Lbl: 'PP', stat2: '96', tag: 'First-Over Wicket Guarantee' },
  { id: 'p14', set: 'M2 // MARQUEE 2', name: 'Ishan Kishan', role: 'WK', nat: 'IND', country: 'India', prev: 'SRH', base: 2.0, ovr: 87, bat: 88, bowl: 10, pp: 90, death: 78, stat1Lbl: 'SR', stat1: '146', stat2Lbl: 'AVG', stat2: '31.9', tag: 'Pocket Dynamo • WK Opener' },

  // B1 // CAPPED BATTERS
  { id: 'p15', set: 'B1 // CAPPED BATTERS', name: 'Jake Fraser-McGurk', role: 'BAT', nat: 'OS', country: 'Australia', prev: 'DC', base: 2.0, ovr: 86, bat: 89, bowl: 10, pp: 96, death: 72, stat1Lbl: 'SR', stat1: '214', stat2Lbl: 'AVG', stat2: '33.0', tag: '200+ SR Powerplay Carnage' },
  { id: 'p16', set: 'B1 // CAPPED BATTERS', name: 'Harry Brook', role: 'BAT', nat: 'OS', country: 'England', prev: 'DC', base: 2.0, ovr: 85, bat: 87, bowl: 15, pp: 80, death: 88, stat1Lbl: 'SR', stat1: '152', stat2Lbl: 'AVG', stat2: '31.5', tag: 'Pace Destroyer • High Ceiling' },
  { id: 'p17', set: 'B1 // CAPPED BATTERS', name: 'Devon Conway', role: 'BAT', nat: 'OS', country: 'New Zealand', prev: 'CSK', base: 2.0, ovr: 87, bat: 88, bowl: 10, pp: 88, death: 79, stat1Lbl: 'SR', stat1: '141', stat2Lbl: 'AVG', stat2: '46.1', tag: 'Lefty Anchor • Spin Sweeper' },
  { id: 'p18', set: 'B1 // CAPPED BATTERS', name: 'Faf du Plessis', role: 'BAT', nat: 'OS', country: 'South Africa', prev: 'DC', base: 2.0, ovr: 86, bat: 88, bowl: 10, pp: 91, death: 76, stat1Lbl: 'SR', stat1: '147', stat2Lbl: 'AVG', stat2: '36.0', tag: 'Experienced PP Captain' },
  { id: 'p19', set: 'B1 // CAPPED BATTERS', name: 'Aiden Markram', role: 'BAT', nat: 'OS', country: 'South Africa', prev: 'LSG', base: 2.0, ovr: 85, bat: 86, bowl: 52, pp: 82, death: 81, stat1Lbl: 'SR', stat1: '134', stat2Lbl: 'AVG', stat2: '31.2', tag: 'Middle-Order Stabilizer + Off-Spin' },
  { id: 'p20', set: 'B1 // CAPPED BATTERS', name: 'Ajinkya Rahane', role: 'BAT', nat: 'IND', country: 'India', prev: 'KKR', base: 1.5, ovr: 83, bat: 84, bowl: 10, pp: 85, death: 76, stat1Lbl: 'SR', stat1: '144', stat2Lbl: 'AVG', stat2: '31.5', tag: 'KKR Captain • Classical Timer' },
  { id: 'p21', set: 'B1 // CAPPED BATTERS', name: 'Tim David', role: 'BAT', nat: 'OS', country: 'Australia', prev: 'RCB', base: 2.0, ovr: 85, bat: 87, bowl: 10, pp: 65, death: 93, stat1Lbl: 'SR', stat1: '170', stat2Lbl: 'DEATH', stat2: '93', tag: 'Pure Death Six-Machine' },
  { id: 'p22', set: 'B1 // CAPPED BATTERS', name: 'Rovman Powell', role: 'BAT', nat: 'OS', country: 'West Indies', prev: 'KKR', base: 1.5, ovr: 83, bat: 85, bowl: 35, pp: 70, death: 89, stat1Lbl: 'SR', stat1: '150', stat2Lbl: 'DEATH', stat2: '89', tag: 'Heavy Lower-Order Boundary Hitter' },
  { id: 'p23', set: 'B1 // CAPPED BATTERS', name: 'Nitish Rana', role: 'BAT', nat: 'IND', country: 'India', prev: 'RR', base: 1.5, ovr: 83, bat: 84, bowl: 45, pp: 78, death: 82, stat1Lbl: 'SR', stat1: '136', stat2Lbl: 'AVG', stat2: '28.9', tag: 'Left-Hand Spin Hitter' },
  { id: 'p24', set: 'B1 // CAPPED BATTERS', name: 'Devdutt Padikkal', role: 'BAT', nat: 'IND', country: 'India', prev: 'RCB', base: 1.5, ovr: 81, bat: 82, bowl: 10, pp: 83, death: 72, stat1Lbl: 'SR', stat1: '129', stat2Lbl: 'AVG', stat2: '29.4', tag: 'Left-Hand Top Order' },
  { id: 'p25', set: 'B1 // CAPPED BATTERS', name: 'Rahul Tripathi', role: 'BAT', nat: 'IND', country: 'India', prev: 'CSK', base: 0.75, ovr: 82, bat: 83, bowl: 10, pp: 85, death: 78, stat1Lbl: 'SR', stat1: '142', stat2Lbl: 'AVG', stat2: '28.1', tag: 'Intent Merchant at No.3' },
  { id: 'p26', set: 'B1 // CAPPED BATTERS', name: 'Karun Nair', role: 'BAT', nat: 'IND', country: 'India', prev: 'DC', base: 0.5, ovr: 81, bat: 83, bowl: 10, pp: 82, death: 80, stat1Lbl: 'SR', stat1: '140', stat2Lbl: 'AVG', stat2: '34.0', tag: 'Domestic Red-Hot Form Comeback' },
  { id: 'p27', set: 'B1 // CAPPED BATTERS', name: 'Kane Williamson', role: 'BAT', nat: 'OS', country: 'New Zealand', prev: 'GT', base: 2.0, ovr: 84, bat: 86, bowl: 15, pp: 82, death: 78, stat1Lbl: 'AVG', stat1: '36.2', stat2Lbl: 'SR', stat2: '128', tag: 'Tactical Anchor • Spin Reader' },
  { id: 'p28', set: 'B1 // CAPPED BATTERS', name: 'Manish Pandey', role: 'BAT', nat: 'IND', country: 'India', prev: 'KKR', base: 0.75, ovr: 80, bat: 81, bowl: 10, pp: 79, death: 78, stat1Lbl: 'RUNS', stat1: '3850', stat2Lbl: 'SR', stat2: '123', tag: 'Veteran Indian Middle-Order' },
  { id: 'p29', set: 'B1 // CAPPED BATTERS', name: 'Sherfane Rutherford', role: 'BAT', nat: 'OS', country: 'West Indies', prev: 'GT', base: 1.5, ovr: 83, bat: 85, bowl: 25, pp: 70, death: 88, stat1Lbl: 'SR', stat1: '154', stat2Lbl: 'DEATH', stat2: '88', tag: 'Lefty Caribbean Finisher' },

  // AR1 // CAPPED ALL-ROUNDERS
  { id: 'p30', set: 'AR1 // ALL-ROUNDERS', name: 'Venkatesh Iyer', role: 'AR', nat: 'IND', country: 'India', prev: 'KKR', base: 2.0, ovr: 87, bat: 88, bowl: 64, pp: 84, death: 86, stat1Lbl: 'SR', stat1: '147', stat2Lbl: 'AVG', stat2: '36.2', tag: 'Clutch Playoff Batter + Medium Pace' },
  { id: 'p31', set: 'AR1 // ALL-ROUNDERS', name: 'Marcus Stoinis', role: 'AR', nat: 'OS', country: 'Australia', prev: 'PBKS', base: 2.0, ovr: 88, bat: 87, bowl: 79, pp: 80, death: 88, stat1Lbl: 'SR', stat1: '148', stat2Lbl: 'WKTS', stat2: '43', tag: 'Power Finisher + Heavy Ball' },
  { id: 'p32', set: 'AR1 // ALL-ROUNDERS', name: 'Sam Curran', role: 'AR', nat: 'OS', country: 'England', prev: 'CSK', base: 2.0, ovr: 86, bat: 80, bowl: 85, pp: 84, death: 86, stat1Lbl: 'SR', stat1: '138', stat2Lbl: 'DEATH', stat2: '86', tag: 'Left-Arm Swing + Lower Order Pinch' },
  { id: 'p33', set: 'AR1 // ALL-ROUNDERS', name: 'Glenn Maxwell', role: 'AR', nat: 'OS', country: 'Australia', prev: 'PBKS', base: 2.0, ovr: 86, bat: 86, bowl: 77, pp: 81, death: 85, stat1Lbl: 'SR', stat1: '157', stat2Lbl: 'ECO', stat2: '8.1', tag: 'Match-Winner on Any Surface' },
  { id: 'p34', set: 'AR1 // ALL-ROUNDERS', name: 'Mitchell Marsh', role: 'AR', nat: 'OS', country: 'Australia', prev: 'LSG', base: 2.0, ovr: 86, bat: 87, bowl: 76, pp: 89, death: 80, stat1Lbl: 'SR', stat1: '154', stat2Lbl: 'AVG', stat2: '31.0', tag: 'Top-Order Brute Force' },
  { id: 'p35', set: 'AR1 // ALL-ROUNDERS', name: 'Rachin Ravindra', role: 'AR', nat: 'OS', country: 'New Zealand', prev: 'CSK', base: 1.5, ovr: 85, bat: 86, bowl: 74, pp: 88, death: 75, stat1Lbl: 'SR', stat1: '152', stat2Lbl: 'ECO', stat2: '7.9', tag: 'Lefty Opener + Left-Arm Orthodox' },
  { id: 'p36', set: 'AR1 // ALL-ROUNDERS', name: 'Ravichandran Ashwin', role: 'AR', nat: 'IND', country: 'India', prev: 'CSK', base: 2.0, ovr: 85, bat: 68, bowl: 87, pp: 86, death: 80, stat1Lbl: 'ECO', stat1: '7.1', stat2Lbl: 'WKTS', stat2: '180', tag: 'Tactical Mastermind • Carrom Ball' },
  { id: 'p37', set: 'AR1 // ALL-ROUNDERS', name: 'Washington Sundar', role: 'AR', nat: 'IND', country: 'India', prev: 'GT', base: 2.0, ovr: 84, bat: 76, bowl: 85, pp: 89, death: 78, stat1Lbl: 'ECO', stat1: '7.5', stat2Lbl: 'PP', stat2: '89', tag: 'Powerplay Off-Spin + Lefty Float' },
  { id: 'p38', set: 'AR1 // ALL-ROUNDERS', name: 'Krunal Pandya', role: 'AR', nat: 'IND', country: 'India', prev: 'RCB', base: 2.0, ovr: 85, bat: 77, bowl: 86, pp: 84, death: 82, stat1Lbl: 'ECO', stat1: '7.3', stat2Lbl: 'SR', stat2: '136', tag: 'Defensive Left-Arm Spin + Utility' },
  { id: 'p39', set: 'AR1 // ALL-ROUNDERS', name: 'Marco Jansen', role: 'AR', nat: 'OS', country: 'South Africa', prev: 'PBKS', base: 1.25, ovr: 85, bat: 74, bowl: 86, pp: 90, death: 80, stat1Lbl: 'PP', stat1: '90', stat2Lbl: 'SR', stat2: '146', tag: '6ft8 Left-Arm Swing + Lower Hitter' },
  { id: 'p40', set: 'AR1 // ALL-ROUNDERS', name: 'Will Jacks', role: 'AR', nat: 'OS', country: 'England', prev: 'MI', base: 2.0, ovr: 86, bat: 88, bowl: 72, pp: 91, death: 82, stat1Lbl: 'SR', stat1: '175', stat2Lbl: 'ECO', stat2: '8.2', tag: '41-Ball Century Power + Off-Spin' },
  { id: 'p41', set: 'AR1 // ALL-ROUNDERS', name: 'Mitchell Santner', role: 'AR', nat: 'OS', country: 'New Zealand', prev: 'MI', base: 2.0, ovr: 85, bat: 72, bowl: 87, pp: 84, death: 83, stat1Lbl: 'ECO', stat1: '7.0', stat2Lbl: 'SPIN', stat2: '88', tag: 'Pinpoint Left-Arm Orthodox' },
  { id: 'p42', set: 'AR1 // ALL-ROUNDERS', name: 'Wanindu Hasaranga', role: 'AR', nat: 'OS', country: 'Sri Lanka', prev: 'RR', base: 2.0, ovr: 87, bat: 68, bowl: 89, pp: 74, death: 85, stat1Lbl: 'ECO', stat1: '7.9', stat2Lbl: 'SR', stat2: '15.8', tag: 'Googly Machine + Pinch Hitter' },
  { id: 'p43', set: 'AR1 // ALL-ROUNDERS', name: 'Moeen Ali', role: 'AR', nat: 'OS', country: 'England', prev: 'KKR', base: 2.0, ovr: 83, bat: 82, bowl: 79, pp: 78, death: 80, stat1Lbl: 'SR', stat1: '142', stat2Lbl: 'ECO', stat2: '7.4', tag: 'Spin-Hitting All-Rounder' },
  { id: 'p44', set: 'AR1 // ALL-ROUNDERS', name: 'Glenn Phillips', role: 'AR', nat: 'OS', country: 'New Zealand', prev: 'GT', base: 2.0, ovr: 84, bat: 85, bowl: 68, pp: 76, death: 88, stat1Lbl: 'SR', stat1: '151', stat2Lbl: 'DEATH', stat2: '88', tag: 'Electric Fielder + Explosive Finisher' },
  { id: 'p45', set: 'AR1 // ALL-ROUNDERS', name: 'Romario Shepherd', role: 'AR', nat: 'OS', country: 'West Indies', prev: 'RCB', base: 1.5, ovr: 83, bat: 82, bowl: 77, pp: 72, death: 89, stat1Lbl: 'SR', stat1: '178', stat2Lbl: 'DEATH', stat2: '89', tag: '32-Run Over Beast' },
  { id: 'p46', set: 'AR1 // ALL-ROUNDERS', name: 'Azmatullah Omarzai', role: 'AR', nat: 'OS', country: 'Afghanistan', prev: 'PBKS', base: 1.5, ovr: 83, bat: 78, bowl: 82, pp: 85, death: 79, stat1Lbl: 'PP', stat1: '85', stat2Lbl: 'SR', stat2: '138', tag: 'New-Ball Seam + Middle Power' },
  { id: 'p47', set: 'AR1 // ALL-ROUNDERS', name: 'Shahbaz Ahmed', role: 'AR', nat: 'IND', country: 'India', prev: 'LSG', base: 1.0, ovr: 80, bat: 74, bowl: 79, pp: 76, death: 78, stat1Lbl: 'ECO', stat1: '8.1', stat2Lbl: 'SR', stat2: '131', tag: 'Left-Arm Spin + Finisher' },
  { id: 'p48', set: 'AR1 // ALL-ROUNDERS', name: 'Deepak Hooda', role: 'AR', nat: 'IND', country: 'India', prev: 'CSK', base: 0.75, ovr: 80, bat: 81, bowl: 55, pp: 76, death: 82, stat1Lbl: 'SR', stat1: '134', stat2Lbl: 'AVG', stat2: '24.5', tag: 'Indian Middle-Order Utility' },
  { id: 'p49', set: 'AR1 // ALL-ROUNDERS', name: 'Vijay Shankar', role: 'AR', nat: 'IND', country: 'India', prev: 'CSK', base: 0.75, ovr: 79, bat: 80, bowl: 64, pp: 72, death: 80, stat1Lbl: 'SR', stat1: '132', stat2Lbl: 'AVG', stat2: '26.8', tag: '3D Pace-Spin Middle Utility' },

  // WK1 // WICKETKEEPERS
  { id: 'p50', set: 'WK1 // WICKETKEEPERS', name: 'Phil Salt', role: 'WK', nat: 'OS', country: 'England', prev: 'RCB', base: 2.0, ovr: 89, bat: 91, bowl: 10, pp: 95, death: 82, stat1Lbl: 'SR', stat1: '175', stat2Lbl: 'AVG', stat2: '36.8', tag: 'Relentless Powerplay Enforcer' },
  { id: 'p51', set: 'WK1 // WICKETKEEPERS', name: 'Quinton de Kock', role: 'WK', nat: 'OS', country: 'South Africa', prev: 'KKR', base: 2.0, ovr: 87, bat: 88, bowl: 10, pp: 91, death: 77, stat1Lbl: 'SR', stat1: '139', stat2Lbl: 'AVG', stat2: '34.5', tag: 'Lefty Opener + Safe Gloves' },
  { id: 'p52', set: 'WK1 // WICKETKEEPERS', name: 'Josh Inglis', role: 'WK', nat: 'OS', country: 'Australia', prev: 'PBKS', base: 2.0, ovr: 84, bat: 85, bowl: 10, pp: 84, death: 84, stat1Lbl: 'SR', stat1: '158', stat2Lbl: 'AVG', stat2: '33.1', tag: '360° Australian Keeper' },
  { id: 'p53', set: 'WK1 // WICKETKEEPERS', name: 'Rahmanullah Gurbaz', role: 'WK', nat: 'OS', country: 'Afghanistan', prev: 'KKR', base: 2.0, ovr: 83, bat: 84, bowl: 10, pp: 88, death: 74, stat1Lbl: 'SR', stat1: '144', stat2Lbl: 'PP', stat2: '88', tag: 'Aggressive Top-Order Spark' },
  { id: 'p54', set: 'WK1 // WICKETKEEPERS', name: 'Ryan Rickelton', role: 'WK', nat: 'OS', country: 'South Africa', prev: 'MI', base: 1.0, ovr: 83, bat: 84, bowl: 10, pp: 87, death: 76, stat1Lbl: 'SR', stat1: '152', stat2Lbl: 'AVG', stat2: '35.0', tag: 'Lefty SA20 Top Scorer' },
  { id: 'p55', set: 'WK1 // WICKETKEEPERS', name: 'Jitesh Sharma', role: 'WK', nat: 'IND', country: 'India', prev: 'RCB', base: 1.0, ovr: 83, bat: 84, bowl: 10, pp: 70, death: 89, stat1Lbl: 'SR', stat1: '156', stat2Lbl: 'DEATH', stat2: '89', tag: 'Lower-Order Ramp Shot Finisher' },
  { id: 'p56', set: 'WK1 // WICKETKEEPERS', name: 'Anuj Rawat', role: 'WK', nat: 'IND', country: 'India', prev: 'GT', base: 0.3, ovr: 78, bat: 79, bowl: 10, pp: 77, death: 80, stat1Lbl: 'SR', stat1: '132', stat2Lbl: 'AVG', stat2: '22.4', tag: 'Lefty Backup WK Finisher' },
  { id: 'p57', set: 'WK1 // WICKETKEEPERS', name: 'Kumar Kushagra', role: 'WK', nat: 'IND', country: 'India', prev: 'GT', base: 0.3, ovr: 77, bat: 78, bowl: 10, pp: 75, death: 80, stat1Lbl: 'SR', stat1: '138', stat2Lbl: 'AGE', stat2: '20', tag: 'Young Indian WK Prospect' },

  // P1 // EXPRESS PACE
  { id: 'p58', set: 'P1 // EXPRESS PACE', name: 'Josh Hazlewood', role: 'BOWL', nat: 'OS', country: 'Australia', prev: 'RCB', base: 2.0, ovr: 90, bat: 18, bowl: 91, pp: 92, death: 88, stat1Lbl: 'ECO', stat1: '7.9', stat2Lbl: 'PP', stat2: '92', tag: 'Test-Match Accuracy in T20s' },
  { id: 'p59', set: 'P1 // EXPRESS PACE', name: 'Jofra Archer', role: 'BOWL', nat: 'OS', country: 'England', prev: 'RR', base: 2.0, ovr: 89, bat: 35, bowl: 90, pp: 91, death: 90, stat1Lbl: 'PACE', stat1: '150k', stat2Lbl: 'ECO', stat2: '7.9', tag: '150kph Thunderbolt • Bounce' },
  { id: 'p60', set: 'P1 // EXPRESS PACE', name: 'Bhuvneshwar Kumar', role: 'BOWL', nat: 'IND', country: 'India', prev: 'RCB', base: 2.0, ovr: 86, bat: 30, bowl: 87, pp: 89, death: 86, stat1Lbl: 'ECO', stat1: '7.6', stat2Lbl: 'WKTS', stat2: '181', tag: 'Swing Veteran • Death Control' },
  { id: 'p61', set: 'P1 // EXPRESS PACE', name: 'Harshal Patel', role: 'BOWL', nat: 'IND', country: 'India', prev: 'SRH', base: 2.0, ovr: 86, bat: 35, bowl: 87, pp: 72, death: 91, stat1Lbl: 'WKTS', stat1: '135', stat2Lbl: 'DEATH', stat2: '91', tag: '2x Purple Cap • Dipping Slower Ball' },
  { id: 'p62', set: 'P1 // EXPRESS PACE', name: 'T Natarajan', role: 'BOWL', nat: 'IND', country: 'India', prev: 'DC', base: 2.0, ovr: 86, bat: 15, bowl: 87, pp: 78, death: 91, stat1Lbl: 'ECO', stat1: '8.5', stat2Lbl: 'DEATH', stat2: '91', tag: 'Left-Arm Yorker Specialist' },
  { id: 'p63', set: 'P1 // EXPRESS PACE', name: 'Khaleel Ahmed', role: 'BOWL', nat: 'IND', country: 'India', prev: 'CSK', base: 2.0, ovr: 85, bat: 15, bowl: 86, pp: 90, death: 80, stat1Lbl: 'PP', stat1: '90', stat2Lbl: 'ECO', stat2: '8.6', tag: 'Left-Arm New-Ball Swing' },
  { id: 'p64', set: 'P1 // EXPRESS PACE', name: 'Deepak Chahar', role: 'BOWL', nat: 'IND', country: 'India', prev: 'MI', base: 2.0, ovr: 85, bat: 42, bowl: 85, pp: 91, death: 76, stat1Lbl: 'PP', stat1: '91', stat2Lbl: 'ECO', stat2: '7.9', tag: 'Powerplay Swing Specialist' },
  { id: 'p65', set: 'P1 // EXPRESS PACE', name: 'Avesh Khan', role: 'BOWL', nat: 'IND', country: 'India', prev: 'LSG', base: 2.0, ovr: 85, bat: 18, bowl: 86, pp: 82, death: 86, stat1Lbl: 'PACE', stat1: '145k', stat2Lbl: 'WKTS', stat2: '74', tag: 'Hit-the-Deck Death Seam' },
  { id: 'p66', set: 'P1 // EXPRESS PACE', name: 'Mukesh Kumar', role: 'BOWL', nat: 'IND', country: 'India', prev: 'DC', base: 2.0, ovr: 84, bat: 15, bowl: 85, pp: 81, death: 87, stat1Lbl: 'DEATH', stat1: '87', stat2Lbl: 'ECO', stat2: '8.8', tag: 'Wide-Yorker Death Specialist' },
  { id: 'p67', set: 'P1 // EXPRESS PACE', name: 'Prasidh Krishna', role: 'BOWL', nat: 'IND', country: 'India', prev: 'GT', base: 2.0, ovr: 85, bat: 15, bowl: 86, pp: 85, death: 85, stat1Lbl: 'PACE', stat1: '144k', stat2Lbl: 'ECO', stat2: '8.4', tag: 'Hit-the-Deck Tall Pacer' },
  { id: 'p68', set: 'P1 // EXPRESS PACE', name: 'Anrich Nortje', role: 'BOWL', nat: 'OS', country: 'South Africa', prev: 'KKR', base: 2.0, ovr: 86, bat: 18, bowl: 87, pp: 86, death: 85, stat1Lbl: 'PACE', stat1: '152k', stat2Lbl: 'WKTS', stat2: '60', tag: '152kph Raw Thunder' },
  { id: 'p69', set: 'P1 // EXPRESS PACE', name: 'Lockie Ferguson', role: 'BOWL', nat: 'OS', country: 'New Zealand', prev: 'PBKS', base: 2.0, ovr: 85, bat: 20, bowl: 86, pp: 84, death: 85, stat1Lbl: 'PACE', stat1: '150k', stat2Lbl: 'ECO', stat2: '8.7', tag: 'Middle-Over Express Pace' },
  { id: 'p70', set: 'P1 // EXPRESS PACE', name: 'Akash Deep', role: 'BOWL', nat: 'IND', country: 'India', prev: 'LSG', base: 1.0, ovr: 83, bat: 22, bowl: 84, pp: 86, death: 80, stat1Lbl: 'PP', stat1: '86', stat2Lbl: 'PACE', stat2: '142k', tag: 'Heavy Seam Movement' },
  { id: 'p71', set: 'P1 // EXPRESS PACE', name: 'Tushar Deshpande', role: 'BOWL', nat: 'IND', country: 'India', prev: 'RR', base: 1.0, ovr: 83, bat: 16, bowl: 84, pp: 82, death: 84, stat1Lbl: 'WKTS', stat1: '42', stat2Lbl: 'DEATH', stat2: '84', tag: 'Wicket-Taking Domestic Pacer' },
  { id: 'p72', set: 'P1 // EXPRESS PACE', name: 'Jaydev Unadkat', role: 'BOWL', nat: 'IND', country: 'India', prev: 'SRH', base: 1.0, ovr: 81, bat: 25, bowl: 82, pp: 80, death: 82, stat1Lbl: 'ECO', stat1: '8.7', stat2Lbl: 'WKTS', stat2: '99', tag: 'Left-Arm Cutter Specialist' },
  { id: 'p73', set: 'P1 // EXPRESS PACE', name: 'Nathan Ellis', role: 'BOWL', nat: 'OS', country: 'Australia', prev: 'CSK', base: 1.25, ovr: 84, bat: 20, bowl: 85, pp: 76, death: 89, stat1Lbl: 'DEATH', stat1: '89', stat2Lbl: 'ECO', stat2: '8.1', tag: 'Back-of-Hand Slower Ball Master' },
  { id: 'p74', set: 'P1 // EXPRESS PACE', name: 'Reece Topley', role: 'BOWL', nat: 'OS', country: 'England', prev: 'MI', base: 0.75, ovr: 82, bat: 15, bowl: 83, pp: 87, death: 78, stat1Lbl: 'PP', stat1: '87', stat2Lbl: 'HEIGHT', stat2: '6ft7', tag: 'Left-Arm Bounce + Swing' },
  { id: 'p75', set: 'P1 // EXPRESS PACE', name: 'Lungi Ngidi', role: 'BOWL', nat: 'OS', country: 'South Africa', prev: 'RCB', base: 1.0, ovr: 82, bat: 16, bowl: 83, pp: 84, death: 81, stat1Lbl: 'ECO', stat1: '8.2', stat2Lbl: 'WKTS', stat2: '25', tag: 'Deceptive Off-Cutter Seam' },
  { id: 'p76', set: 'P1 // EXPRESS PACE', name: 'Spencer Johnson', role: 'BOWL', nat: 'OS', country: 'Australia', prev: 'KKR', base: 2.0, ovr: 83, bat: 16, bowl: 84, pp: 85, death: 82, stat1Lbl: 'PACE', stat1: '148k', stat2Lbl: 'PP', stat2: '85', tag: 'Left-Arm Express Bounce' },
  { id: 'p77', set: 'P1 // EXPRESS PACE', name: 'Shamar Joseph', role: 'BOWL', nat: 'OS', country: 'West Indies', prev: 'LSG', base: 0.75, ovr: 82, bat: 20, bowl: 83, pp: 84, death: 80, stat1Lbl: 'PACE', stat1: '150k', stat2Lbl: 'WKTS', stat2: '12', tag: 'Fiery 150kph Caribbean Pace' },

  // S1 // SPIN WIZARDS
  { id: 'p78', set: 'S1 // SPIN WIZARDS', name: 'Noor Ahmad', role: 'BOWL', nat: 'OS', country: 'Afghanistan', prev: 'CSK', base: 2.0, ovr: 88, bat: 20, bowl: 89, pp: 78, death: 88, stat1Lbl: 'ECO', stat1: '7.4', stat2Lbl: 'SR', stat2: '16.5', tag: 'Left-Arm Wrist Spin • Chepauk Cheat Code' },
  { id: 'p79', set: 'S1 // SPIN WIZARDS', name: 'Maheesh Theekshana', role: 'BOWL', nat: 'OS', country: 'Sri Lanka', prev: 'RR', base: 2.0, ovr: 85, bat: 20, bowl: 86, pp: 89, death: 82, stat1Lbl: 'ECO', stat1: '7.5', stat2Lbl: 'PP', stat2: '89', tag: 'Powerplay Carrom Mystery Spin' },
  { id: 'p80', set: 'S1 // SPIN WIZARDS', name: 'Adam Zampa', role: 'BOWL', nat: 'OS', country: 'Australia', prev: 'SRH', base: 2.0, ovr: 86, bat: 15, bowl: 87, pp: 74, death: 84, stat1Lbl: 'ECO', stat1: '7.7', stat2Lbl: 'SPIN', stat2: '89', tag: 'World-Cup Winning Leg-Spinner' },
  { id: 'p81', set: 'S1 // SPIN WIZARDS', name: 'Rahul Chahar', role: 'BOWL', nat: 'IND', country: 'India', prev: 'SRH', base: 1.0, ovr: 82, bat: 22, bowl: 83, pp: 72, death: 78, stat1Lbl: 'ECO', stat1: '7.7', stat2Lbl: 'WKTS', stat2: '75', tag: 'Quick Leg-Break Middle Enforcer' },
  { id: 'p82', set: 'S1 // SPIN WIZARDS', name: 'Sai Kishore', role: 'BOWL', nat: 'IND', country: 'India', prev: 'GT', base: 0.75, ovr: 83, bat: 30, bowl: 84, pp: 82, death: 80, stat1Lbl: 'ECO', stat1: '7.4', stat2Lbl: 'SPIN', stat2: '85', tag: 'Tall Left-Arm Orthodox' },
  { id: 'p83', set: 'S1 // SPIN WIZARDS', name: 'Harpreet Brar', role: 'AR', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.3, ovr: 82, bat: 56, bowl: 83, pp: 78, death: 81, stat1Lbl: 'ECO', stat1: '7.4', stat2Lbl: 'SPIN', stat2: '84', tag: 'Economical Left-Arm Spin' },
  { id: 'p84', set: 'S1 // SPIN WIZARDS', name: 'Karn Sharma', role: 'BOWL', nat: 'IND', country: 'India', prev: 'MI', base: 0.5, ovr: 80, bat: 28, bowl: 81, pp: 72, death: 76, stat1Lbl: 'ECO', stat1: '7.9', stat2Lbl: 'WKTS', stat2: '76', tag: 'Experienced Leg-Spinner' },
  { id: 'p85', set: 'S1 // SPIN WIZARDS', name: 'Shreyas Gopal', role: 'BOWL', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 79, bat: 34, bowl: 80, pp: 72, death: 76, stat1Lbl: 'ECO', stat1: '8.0', stat2Lbl: 'WKTS', stat2: '52', tag: 'Googly Specialist' },

  // U1 // UNCAPPED BATTERS & WKs
  { id: 'p86', set: 'U1 // UNCAPPED BATTERS', name: 'Ashutosh Sharma', role: 'BAT', nat: 'IND', country: 'India', prev: 'DC', base: 0.3, ovr: 83, bat: 85, bowl: 10, pp: 70, death: 91, stat1Lbl: 'SR', stat1: '172', stat2Lbl: 'DEATH', stat2: '91', tag: 'Fearless Impact Finisher' },
  { id: 'p87', set: 'U1 // UNCAPPED BATTERS', name: 'Nehal Wadhera', role: 'BAT', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.3, ovr: 82, bat: 84, bowl: 15, pp: 76, death: 86, stat1Lbl: 'SR', stat1: '149', stat2Lbl: 'DEATH', stat2: '86', tag: 'Left-Hand Middle-Order Hitter' },
  { id: 'p88', set: 'U1 // UNCAPPED BATTERS', name: 'Angkrish Raghuvanshi', role: 'BAT', nat: 'IND', country: 'India', prev: 'KKR', base: 0.3, ovr: 81, bat: 83, bowl: 10, pp: 84, death: 78, stat1Lbl: 'SR', stat1: '155', stat2Lbl: 'AVG', stat2: '30.5', tag: 'Stylish Top-Order Prodigy' },
  { id: 'p89', set: 'U1 // UNCAPPED BATTERS', name: 'Sameer Rizvi', role: 'BAT', nat: 'IND', country: 'India', prev: 'DC', base: 0.3, ovr: 80, bat: 82, bowl: 20, pp: 72, death: 85, stat1Lbl: 'SR', stat1: '156', stat2Lbl: 'DEATH', stat2: '85', tag: 'No-Look Sixes vs Spin' },
  { id: 'p90', set: 'U1 // UNCAPPED BATTERS', name: 'Vaibhav Suryavanshi', role: 'BAT', nat: 'IND', country: 'India', prev: 'RR', base: 0.3, ovr: 81, bat: 83, bowl: 10, pp: 88, death: 76, stat1Lbl: 'AGE', stat1: '14', stat2Lbl: 'SR', stat2: '165', tag: 'Record Teen Prodigy Opener' },
  { id: 'p91', set: 'U1 // UNCAPPED BATTERS', name: 'Priyansh Arya', role: 'BAT', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.3, ovr: 81, bat: 83, bowl: 10, pp: 88, death: 78, stat1Lbl: 'SR', stat1: '169', stat2Lbl: 'PP', stat2: '88', tag: '6-Sixes-in-an-Over Lefty' },
  { id: 'p92', set: 'U1 // UNCAPPED BATTERS', name: 'Abhinav Manohar', role: 'BAT', nat: 'IND', country: 'India', prev: 'SRH', base: 0.3, ovr: 80, bat: 82, bowl: 10, pp: 70, death: 85, stat1Lbl: 'SR', stat1: '150', stat2Lbl: 'DEATH', stat2: '85', tag: 'Lower-Order Six Hitter' },
  { id: 'p93', set: 'U1 // UNCAPPED BATTERS', name: 'Robin Minz', role: 'WK', nat: 'IND', country: 'India', prev: 'MI', base: 0.3, ovr: 78, bat: 80, bowl: 10, pp: 76, death: 82, stat1Lbl: 'SR', stat1: '158', stat2Lbl: 'ROLE', stat2: 'WK', tag: 'Lefty WK Power Finisher' },

  // U2 // UNCAPPED BOWLERS & ARs
  { id: 'p94', set: 'U2 // UNCAPPED BOWL & AR', name: 'Naman Dhir', role: 'AR', nat: 'IND', country: 'India', prev: 'MI', base: 0.3, ovr: 82, bat: 83, bowl: 68, pp: 80, death: 86, stat1Lbl: 'SR', stat1: '168', stat2Lbl: 'ECO', stat2: '8.1', tag: 'Clean-Hitting Indian AR' },
  { id: 'p95', set: 'U2 // UNCAPPED BOWL & AR', name: 'Vaibhav Arora', role: 'BOWL', nat: 'IND', country: 'India', prev: 'KKR', base: 0.3, ovr: 81, bat: 15, bowl: 82, pp: 86, death: 76, stat1Lbl: 'ECO', stat1: '8.4', stat2Lbl: 'PP', stat2: '86', tag: 'New-Ball Outswinger' },
  { id: 'p96', set: 'U2 // UNCAPPED BOWL & AR', name: 'Rasikh Salam', role: 'BOWL', nat: 'IND', country: 'India', prev: 'RCB', base: 0.3, ovr: 82, bat: 18, bowl: 83, pp: 75, death: 87, stat1Lbl: 'ECO', stat1: '8.5', stat2Lbl: 'DEATH', stat2: '87', tag: 'Slower-Ball Death Gem' },
  { id: 'p97', set: 'U2 // UNCAPPED BOWL & AR', name: 'Suyash Sharma', role: 'BOWL', nat: 'IND', country: 'India', prev: 'RCB', base: 0.3, ovr: 81, bat: 10, bowl: 82, pp: 70, death: 80, stat1Lbl: 'ECO', stat1: '7.9', stat2Lbl: 'SPIN', stat2: '83', tag: 'Aggressive Leg-Spin Impact' },
  { id: 'p98', set: 'U2 // UNCAPPED BOWL & AR', name: 'Anshul Kamboj', role: 'BOWL', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 80, bat: 28, bowl: 81, pp: 83, death: 79, stat1Lbl: 'ECO', stat1: '8.2', stat2Lbl: 'PP', stat2: '83', tag: 'Hard-Length Domestic Seam' },
  { id: 'p99', set: 'U2 // UNCAPPED BOWL & AR', name: 'Vipraj Nigam', role: 'AR', nat: 'IND', country: 'India', prev: 'DC', base: 0.3, ovr: 80, bat: 74, bowl: 81, pp: 76, death: 80, stat1Lbl: 'SPIN', stat1: '81', stat2Lbl: 'SR', stat2: '152', tag: 'Leg-Spinning Lower Hitter' },
  { id: 'p100', set: 'U2 // UNCAPPED BOWL & AR', name: 'Arjun Tendulkar', role: 'AR', nat: 'IND', country: 'India', prev: 'MI', base: 0.3, ovr: 77, bat: 52, bowl: 79, pp: 82, death: 74, stat1Lbl: 'PP', stat1: '82', stat2Lbl: 'ARM', stat2: 'LEFT', tag: 'Left-Arm New-Ball Seam' },
  { id: 'p101', set: 'U2 // UNCAPPED BOWL & AR', name: 'Mukesh Choudhary', role: 'BOWL', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 79, bat: 15, bowl: 80, pp: 84, death: 76, stat1Lbl: 'PP', stat1: '84', stat2Lbl: 'ARM', stat2: 'LEFT', tag: 'Left-Arm Swing Bowler' },
  { id: 'p102', set: 'U2 // UNCAPPED BOWL & AR', name: 'Ashwani Kumar', role: 'BOWL', nat: 'IND', country: 'India', prev: 'MI', base: 0.3, ovr: 78, bat: 15, bowl: 79, pp: 81, death: 78, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'ECO', stat2: '8.3', tag: 'Left-Arm Domestic Quick' },
  { id: 'p103', set: 'U2 // UNCAPPED BOWL & AR', name: 'Swapnil Singh', role: 'AR', nat: 'IND', country: 'India', prev: 'RCB', base: 0.3, ovr: 78, bat: 64, bowl: 80, pp: 81, death: 75, stat1Lbl: 'ECO', stat1: '7.8', stat2Lbl: 'SPIN', stat2: '80', tag: 'Powerplay Left-Arm Spin' },
  { id: 'p104', set: 'U2 // UNCAPPED BOWL & AR', name: 'Simarjeet Singh', role: 'BOWL', nat: 'IND', country: 'India', prev: 'SRH', base: 0.3, ovr: 79, bat: 15, bowl: 80, pp: 82, death: 79, stat1Lbl: 'PACE', stat1: '146k', stat2Lbl: 'PP', stat2: '82', tag: 'Skiddy Hit-the-Deck Quick' },

  // HYPE 2025-26 BREAKOUT & MARQUEE STARS
  { id: 'p105', set: 'M1 // MARQUEE 1', name: 'Cameron Green', role: 'AR', nat: 'OS', country: 'Australia', prev: 'KKR', base: 2.0, ovr: 91, bat: 89, bowl: 85, pp: 86, death: 91, stat1Lbl: 'SR', stat1: '153', stat2Lbl: 'PACE', stat2: '142k', tag: '₹25.20 Cr Record Overseas Buy • Pace AR' },
  { id: 'p106', set: 'B1 // CAPPED BATTERS', name: 'Dewald Brevis', role: 'BAT', nat: 'OS', country: 'South Africa', prev: 'CSK', base: 1.5, ovr: 86, bat: 88, bowl: 30, pp: 84, death: 90, stat1Lbl: 'SR', stat1: '166', stat2Lbl: 'TAG', stat2: '360°', tag: 'Baby AB • Fearless CSK Power-Hitter' },
  { id: 'p107', set: 'U1 // UNCAPPED BATTERS', name: 'Ayush Mhatre', role: 'BAT', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 82, bat: 84, bowl: 15, pp: 90, death: 78, stat1Lbl: 'SR', stat1: '164', stat2Lbl: 'PP', stat2: '90', tag: 'Fearless Mumbai Prodigy Opener' },
  { id: 'p108', set: 'U2 // UNCAPPED BOWL & AR', name: 'Digvesh Rathi', role: 'BOWL', nat: 'IND', country: 'India', prev: 'LSG', base: 0.3, ovr: 83, bat: 15, bowl: 85, pp: 76, death: 84, stat1Lbl: 'ECO', stat1: '7.6', stat2Lbl: 'SPIN', stat2: '86', tag: 'Breakout LSG Mystery Spinner' },
  { id: 'p109', set: 'U2 // UNCAPPED BOWL & AR', name: 'Vignesh Puthur', role: 'BOWL', nat: 'IND', country: 'India', prev: 'MI', base: 0.3, ovr: 82, bat: 15, bowl: 84, pp: 74, death: 82, stat1Lbl: 'ECO', stat1: '7.7', stat2Lbl: 'SPIN', stat2: '85', tag: 'MI Left-Arm Wrist-Spin Sensation' },
  { id: 'p110', set: 'AR1 // ALL-ROUNDERS', name: 'Jacob Bethell', role: 'AR', nat: 'OS', country: 'England', prev: 'RCB', base: 1.5, ovr: 85, bat: 86, bowl: 72, pp: 87, death: 85, stat1Lbl: 'SR', stat1: '159', stat2Lbl: 'TAG', stat2: 'STAR', tag: 'RCB Starboy • Lefty Explosive AR' },
  { id: 'p111', set: 'AR1 // ALL-ROUNDERS', name: 'Mitchell Owen', role: 'AR', nat: 'OS', country: 'Australia', prev: 'PBKS', base: 1.5, ovr: 84, bat: 85, bowl: 76, pp: 86, death: 86, stat1Lbl: 'SR', stat1: '174', stat2Lbl: 'BBL', stat2: 'MVP', tag: 'BBL Champion Power-Hitter + Seam' },
  { id: 'p112', set: 'S1 // SPIN WIZARDS', name: 'Allah Ghazanfar', role: 'BOWL', nat: 'OS', country: 'Afghanistan', prev: 'MI', base: 1.0, ovr: 85, bat: 20, bowl: 87, pp: 85, death: 84, stat1Lbl: 'ECO', stat1: '7.2', stat2Lbl: 'SPIN', stat2: '88', tag: '18-Yr Mystery Carrom Spinner' },
  { id: 'p113', set: 'U1 // UNCAPPED BATTERS', name: 'Urvil Patel', role: 'WK', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 82, bat: 84, bowl: 10, pp: 91, death: 84, stat1Lbl: 'SR', stat1: '185', stat2Lbl: '100', stat2: '28b', tag: '28-Ball T20 Ton • CSK WK Dynamo' },
  { id: 'p114', set: 'AR1 // ALL-ROUNDERS', name: 'Kamindu Mendis', role: 'AR', nat: 'OS', country: 'Sri Lanka', prev: 'SRH', base: 0.75, ovr: 83, bat: 83, bowl: 77, pp: 78, death: 81, stat1Lbl: 'ARM', stat1: 'BOTH', stat2Lbl: 'AVG', stat2: '34.2', tag: 'Ambidextrous Spin + Clutch Bat' },
  { id: 'p115', set: 'AR1 // ALL-ROUNDERS', name: 'Shardul Thakur', role: 'AR', nat: 'IND', country: 'India', prev: 'LSG', base: 2.0, ovr: 83, bat: 65, bowl: 83, pp: 80, death: 82, stat1Lbl: 'WKTS', stat1: '95', stat2Lbl: 'TAG', stat2: 'LORD', tag: 'Golden-Arm Partnership Breaker' },
  { id: 'p116', set: 'P1 // EXPRESS PACE', name: 'Mustafizur Rahman', role: 'BOWL', nat: 'OS', country: 'Bangladesh', prev: 'KKR', base: 2.0, ovr: 85, bat: 15, bowl: 86, pp: 80, death: 90, stat1Lbl: 'DEATH', stat1: '90', stat2Lbl: 'ECO', stat2: '7.9', tag: 'Fizz • Off-Cutter Death Specialist' },

  // --- AUTHENTIC IPL 2025-2026 FULL SQUAD & AUCTION DEPTH (18-25 PLAYER SQUADS) ---
  { id: 'p117', set: 'U2 // UNCAPPED BOWL & AR', name: 'Prashant Veer', role: 'AR', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 81, bat: 78, bowl: 79, pp: 79, death: 82, stat1Lbl: '2026', stat1: '₹14.2Cr', stat2Lbl: 'ROLE', stat2: 'AR', tag: 'Record Uncapped Spin All-Rounder' },
  { id: 'p118', set: 'U1 // UNCAPPED BATTERS', name: 'Kartik Sharma', role: 'WK', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 81, bat: 83, bowl: 10, pp: 84, death: 86, stat1Lbl: '2026', stat1: '₹14.2Cr', stat2Lbl: 'SR', stat2: '168', tag: 'Explosive Uncapped WK-Finisher' },
  { id: 'p119', set: 'AR1 // ALL-ROUNDERS', name: 'Jason Holder', role: 'AR', nat: 'OS', country: 'West Indies', prev: 'GT', base: 1.5, ovr: 82, bat: 69, bowl: 82, pp: 81, death: 82, stat1Lbl: '2026', stat1: '₹7Cr', stat2Lbl: 'DEATH', stat2: '82', tag: 'Hit-the-Deck Seam & Lower-Order Hitter' },
  { id: 'p120', set: 'P1 // EXPRESS PACE', name: 'Auqib Nabi', role: 'BOWL', nat: 'IND', country: 'India', prev: 'DC', base: 0.3, ovr: 80, bat: 28, bowl: 81, pp: 83, death: 80, stat1Lbl: '2026', stat1: '₹8.4Cr', stat2Lbl: 'SWING', stat2: '84', tag: 'J&K Swing Pacer • IPL 2026 sensation' },
  { id: 'p121', set: 'M2 // CAPPED HEROES', name: 'David Warner', role: 'BAT', nat: 'OS', country: 'Australia', prev: 'DC', base: 2.0, ovr: 85, bat: 87, bowl: 12, pp: 89, death: 80, stat1Lbl: 'RUNS', stat1: '6565', stat2Lbl: 'OP', stat2: 'LEGEND', tag: '3x Orange Cap Icon • Aggressive Opener' },
  { id: 'p122', set: 'B1 // CAPPED BATTERS', name: 'Steve Smith', role: 'BAT', nat: 'OS', country: 'Australia', prev: 'RR', base: 2.0, ovr: 83, bat: 84, bowl: 15, pp: 80, death: 78, stat1Lbl: 'AVG', stat1: '34.5', stat2Lbl: 'CAP', stat2: 'ANCHOR', tag: 'Master Tactician & Anchor Batter' },
  { id: 'p123', set: 'WK1 // GLOVEWORK', name: 'Jonny Bairstow', role: 'WK', nat: 'OS', country: 'England', prev: 'PBKS', base: 2.0, ovr: 84, bat: 86, bowl: 10, pp: 90, death: 82, stat1Lbl: 'SR', stat1: '144', stat2Lbl: '100', stat2: '48b', tag: 'Blistering Powerplay WK-Opener' },
  { id: 'p124', set: 'B1 // CAPPED BATTERS', name: 'Prithvi Shaw', role: 'BAT', nat: 'IND', country: 'India', prev: 'DC', base: 0.75, ovr: 80, bat: 82, bowl: 10, pp: 88, death: 72, stat1Lbl: 'PP', stat1: '88', stat2Lbl: 'SR', stat2: '147', tag: 'Fearless Powerplay Boundary Starter' },
  { id: 'p125', set: 'B1 // CAPPED BATTERS', name: 'Mayank Agarwal', role: 'BAT', nat: 'IND', country: 'India', prev: 'SRH', base: 1.0, ovr: 79, bat: 80, bowl: 10, pp: 82, death: 75, stat1Lbl: 'RUNS', stat1: '2661', stat2Lbl: 'CAP', stat2: 'EX-PBKS', tag: 'Experienced Indian Top-Order Batter' },
  { id: 'p126', set: 'B1 // CAPPED BATTERS', name: 'Sarfaraz Khan', role: 'BAT', nat: 'IND', country: 'India', prev: 'DC', base: 0.75, ovr: 79, bat: 81, bowl: 15, pp: 77, death: 82, stat1Lbl: 'SPIN', stat1: '84', stat2Lbl: 'TAG', stat2: 'SWEEP', tag: 'Middle-Over Spin Sweeper & Striker' },
  { id: 'p127', set: 'B1 // CAPPED BATTERS', name: 'Shahrukh Khan', role: 'AR', nat: 'IND', country: 'India', prev: 'GT', base: 1.0, ovr: 80, bat: 81, bowl: 58, pp: 74, death: 86, stat1Lbl: 'DEATH', stat1: '86', stat2Lbl: 'SIX', stat2: '84', tag: 'TNPL Power-Finishing Muscle' },
  { id: 'p128', set: 'B1 // CAPPED BATTERS', name: 'Abdul Samad', role: 'BAT', nat: 'IND', country: 'India', prev: 'LSG', base: 0.5, ovr: 80, bat: 82, bowl: 45, pp: 74, death: 87, stat1Lbl: 'SR', stat1: '149', stat2Lbl: 'DEATH', stat2: '87', tag: 'Clean Straight-Bat Six Hitter' },
  { id: 'p129', set: 'B1 // CAPPED BATTERS', name: 'Mahipal Lomror', role: 'AR', nat: 'IND', country: 'India', prev: 'GT', base: 0.5, ovr: 79, bat: 80, bowl: 55, pp: 75, death: 83, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'SR', stat2: '143', tag: 'Lefty Middle-Order Spin Hitter' },
  { id: 'p130', set: 'P1 // EXPRESS PACE', name: 'Sandeep Sharma', role: 'BOWL', nat: 'IND', country: 'India', prev: 'RR', base: 1.0, ovr: 84, bat: 15, bowl: 85, pp: 87, death: 88, stat1Lbl: 'PP', stat1: '87', stat2Lbl: 'DEATH', stat2: '88', tag: 'Master Swinging & Knuckleball Yorker' },
  { id: 'p131', set: 'P1 // EXPRESS PACE', name: 'Mohit Sharma', role: 'BOWL', nat: 'IND', country: 'India', prev: 'DC', base: 1.0, ovr: 81, bat: 15, bowl: 82, pp: 76, death: 87, stat1Lbl: 'DEATH', stat1: '87', stat2Lbl: 'CUTTER', stat2: '88', tag: 'Slower-Ball Back-of-Hand Veteran' },
  { id: 'p132', set: 'P1 // EXPRESS PACE', name: 'Ishant Sharma', role: 'BOWL', nat: 'IND', country: 'India', prev: 'GT', base: 0.75, ovr: 80, bat: 15, bowl: 81, pp: 85, death: 78, stat1Lbl: 'TESTS', stat1: '105', stat2Lbl: 'PP', stat2: '85', tag: 'Tall Hit-the-Deck New Ball Swing' },
  { id: 'p133', set: 'P1 // EXPRESS PACE', name: 'Mohsin Khan', role: 'BOWL', nat: 'IND', country: 'India', prev: 'LSG', base: 0.75, ovr: 82, bat: 20, bowl: 83, pp: 85, death: 83, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'ECO', stat2: '8.1', tag: 'Steep Left-Arm Bounce Specialist' },
  { id: 'p134', set: 'P1 // EXPRESS PACE', name: 'Yash Thakur', role: 'BOWL', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.5, ovr: 80, bat: 18, bowl: 81, pp: 78, death: 84, stat1Lbl: 'BEST', stat1: '5/30', stat2Lbl: 'DEATH', stat2: '84', tag: 'Vidarbha Wide-Yorker Pacer' },
  { id: 'p135', set: 'P1 // EXPRESS PACE', name: 'Vyshak Vijaykumar', role: 'BOWL', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.5, ovr: 80, bat: 22, bowl: 81, pp: 79, death: 85, stat1Lbl: 'DEATH', stat1: '85', stat2Lbl: 'ECO', stat2: '8.3', tag: 'Wide-Angle Slower-Ball Pacer' },
  { id: 'p136', set: 'P1 // EXPRESS PACE', name: 'Kuldeep Sen', role: 'BOWL', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.5, ovr: 79, bat: 16, bowl: 80, pp: 79, death: 80, stat1Lbl: 'PACE', stat1: '146k', stat2Lbl: 'HIT', stat2: '80', tag: '146kph Hit-the-Deck Quick' },
  { id: 'p137', set: 'P1 // EXPRESS PACE', name: 'Umran Malik', role: 'BOWL', nat: 'IND', country: 'India', prev: 'KKR', base: 0.75, ovr: 79, bat: 14, bowl: 80, pp: 78, death: 78, stat1Lbl: 'PACE', stat1: '155k', stat2Lbl: 'ENF', stat2: 'SPEED', tag: 'Raw 155kph Speed Gun Enforcer' },
  { id: 'p138', set: 'P1 // EXPRESS PACE', name: 'Navdeep Saini', role: 'BOWL', nat: 'IND', country: 'India', prev: 'RR', base: 0.75, ovr: 78, bat: 20, bowl: 79, pp: 80, death: 77, stat1Lbl: 'PACE', stat1: '147k', stat2Lbl: 'PP', stat2: '80', tag: 'Sharp High-Pace Beam & Seam' },
  { id: 'p139', set: 'P1 // EXPRESS PACE', name: 'Shivam Mavi', role: 'BOWL', nat: 'IND', country: 'India', prev: 'LSG', base: 0.75, ovr: 79, bat: 34, bowl: 80, pp: 82, death: 78, stat1Lbl: 'U19', stat1: 'WC', stat2Lbl: 'PP', stat2: '82', tag: 'Skiddy Outswing & Lower-Order Swinger' },
  { id: 'p140', set: 'P1 // EXPRESS PACE', name: 'Umesh Yadav', role: 'BOWL', nat: 'IND', country: 'India', prev: 'GT', base: 1.0, ovr: 80, bat: 32, bowl: 81, pp: 86, death: 74, stat1Lbl: 'WKTS', stat1: '144', stat2Lbl: 'PP', stat2: '86', tag: '144 IPL Wickets · Powerplay Weapon' },
  { id: 'p141', set: 'P1 // EXPRESS PACE', name: 'Chetan Sakariya', role: 'BOWL', nat: 'IND', country: 'India', prev: 'KKR', base: 0.5, ovr: 78, bat: 18, bowl: 79, pp: 81, death: 79, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'PP', stat2: '81', tag: 'Left-Arm Back-of-Hand Slower' },
  { id: 'p142', set: 'P1 // EXPRESS PACE', name: 'Kartik Tyagi', role: 'BOWL', nat: 'IND', country: 'India', prev: 'GT', base: 0.5, ovr: 78, bat: 16, bowl: 79, pp: 79, death: 83, stat1Lbl: 'PACE', stat1: '145k', stat2Lbl: 'DEATH', stat2: '83', tag: 'Express Wide-Yorker Death Option' },
  { id: 'p143', set: 'P1 // EXPRESS PACE', name: 'Akash Madhwal', role: 'BOWL', nat: 'IND', country: 'India', prev: 'RR', base: 0.5, ovr: 80, bat: 14, bowl: 81, pp: 79, death: 85, stat1Lbl: 'BEST', stat1: '5/5', stat2Lbl: 'DEATH', stat2: '85', tag: 'Playoff 5/5 Yorker Precision' },
  { id: 'p144', set: 'S1 // SPIN WIZARDS', name: 'Mayank Markande', role: 'BOWL', nat: 'IND', country: 'India', prev: 'KKR', base: 0.5, ovr: 79, bat: 20, bowl: 80, pp: 74, death: 77, stat1Lbl: 'SPIN', stat1: '81', stat2Lbl: 'ECO', stat2: '8.3', tag: 'Attacking Leg-Break Googly Bowler' },
  { id: 'p145', set: 'S1 // SPIN WIZARDS', name: 'Piyush Chawla', role: 'BOWL', nat: 'IND', country: 'India', prev: 'MI', base: 0.5, ovr: 80, bat: 38, bowl: 81, pp: 75, death: 78, stat1Lbl: 'WKTS', stat1: '192', stat2Lbl: 'EXP', stat2: 'VET', tag: '192 IPL Wickets · Veteran Googly' },
  { id: 'p146', set: 'S1 // SPIN WIZARDS', name: 'Amit Mishra', role: 'BOWL', nat: 'IND', country: 'India', prev: 'LSG', base: 0.5, ovr: 78, bat: 25, bowl: 79, pp: 72, death: 75, stat1Lbl: 'HAT3', stat1: '3x', stat2Lbl: 'WKTS', stat2: '174', tag: 'Triple IPL Hat-Trick Legend' },
  { id: 'p147', set: 'S1 // SPIN WIZARDS', name: 'M Siddharth', role: 'BOWL', nat: 'IND', country: 'India', prev: 'LSG', base: 0.3, ovr: 78, bat: 15, bowl: 80, pp: 83, death: 76, stat1Lbl: 'PP', stat1: '83', stat2Lbl: 'ARM', stat2: 'LEFT', tag: 'Powerplay Left-Arm Orthodox' },
  { id: 'p148', set: 'S1 // SPIN WIZARDS', name: 'Manav Suthar', role: 'BOWL', nat: 'IND', country: 'India', prev: 'GT', base: 0.3, ovr: 78, bat: 42, bowl: 79, pp: 78, death: 77, stat1Lbl: 'SPIN', stat1: '79', stat2Lbl: 'IND', stat2: 'A', tag: 'Accurate Left-Arm Spinner + Lower Bat' },
  { id: 'p149', set: 'U2 // UNCAPPED BOWL & AR', name: 'Anukul Roy', role: 'AR', nat: 'IND', country: 'India', prev: 'KKR', base: 0.3, ovr: 78, bat: 68, bowl: 78, pp: 78, death: 76, stat1Lbl: 'FIELD', stat1: '95', stat2Lbl: 'SPIN', stat2: '78', tag: 'Economical Spinner & Gun Fielder' },
  { id: 'p150', set: 'U1 // UNCAPPED BATTERS', name: 'Ramandeep Singh', role: 'AR', nat: 'IND', country: 'India', prev: 'KKR', base: 1.0, ovr: 84, bat: 83, bowl: 72, pp: 78, death: 90, stat1Lbl: 'SR', stat1: '185', stat2Lbl: 'DEATH', stat2: '90', tag: 'India Finisher · Relentless Sixes' },
  { id: 'p151', set: 'U2 // UNCAPPED BOWL & AR', name: 'Raj Angad Bawa', role: 'AR', nat: 'IND', country: 'India', prev: 'MI', base: 0.3, ovr: 77, bat: 73, bowl: 75, pp: 76, death: 77, stat1Lbl: 'U19', stat1: 'MVP', stat2Lbl: 'ROLE', stat2: 'AR', tag: 'U19 WC Hero Seam All-Rounder' },
  { id: 'p152', set: 'U2 // UNCAPPED BOWL & AR', name: 'Arshad Khan', role: 'AR', nat: 'IND', country: 'India', prev: 'GT', base: 0.3, ovr: 79, bat: 72, bowl: 79, pp: 80, death: 79, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'PACE', stat2: '138k', tag: 'Left-Arm Swing & Clean Slogger' },
  { id: 'p153', set: 'U2 // UNCAPPED BOWL & AR', name: 'Yudhvir Singh', role: 'AR', nat: 'IND', country: 'India', prev: 'LSG', base: 0.3, ovr: 78, bat: 66, bowl: 79, pp: 81, death: 76, stat1Lbl: 'PACE', stat1: '142k', stat2Lbl: 'PP', stat2: '81', tag: 'Early Seam Strike & Cameo Power' },
  { id: 'p154', set: 'U2 // UNCAPPED BOWL & AR', name: 'Arshin Kulkarni', role: 'AR', nat: 'IND', country: 'India', prev: 'LSG', base: 0.3, ovr: 78, bat: 77, bowl: 72, pp: 80, death: 76, stat1Lbl: 'TAG', stat1: 'U19', stat2Lbl: 'AR', stat2: 'SEAM', tag: 'Explosive Top-Order Pace AR' },
  { id: 'p155', set: 'U2 // UNCAPPED BOWL & AR', name: 'Musheer Khan', role: 'AR', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.3, ovr: 79, bat: 80, bowl: 73, pp: 79, death: 77, stat1Lbl: 'U19', stat1: 'STAR', stat2Lbl: 'SPIN', stat2: '73', tag: 'High-Pedigree All-Format Star' },
  { id: 'p156', set: 'U2 // UNCAPPED BOWL & AR', name: 'Nishant Sindhu', role: 'AR', nat: 'IND', country: 'India', prev: 'GT', base: 0.3, ovr: 77, bat: 74, bowl: 75, pp: 76, death: 75, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'AR', stat2: 'SPIN', tag: 'Lefty All-Rounder & U19 Champion' },
  { id: 'p157', set: 'U2 // UNCAPPED BOWL & AR', name: 'Jayant Yadav', role: 'AR', nat: 'IND', country: 'India', prev: 'GT', base: 0.5, ovr: 77, bat: 64, bowl: 78, pp: 79, death: 75, stat1Lbl: 'ECO', stat1: '7.1', stat2Lbl: 'EXP', stat2: 'TEST', tag: 'Tight Off-Spinner vs Lefties' },
  { id: 'p158', set: 'U1 // UNCAPPED BATTERS', name: 'Aniket Verma', role: 'BAT', nat: 'IND', country: 'India', prev: 'SRH', base: 0.3, ovr: 81, bat: 84, bowl: 20, pp: 80, death: 88, stat1Lbl: 'SR', stat1: '205', stat2Lbl: 'SIX', stat2: 'POWER', tag: 'Fearless SRH Spin-Hitting Sensation' },
  { id: 'p159', set: 'U1 // UNCAPPED BATTERS', name: 'Shaik Rasheed', role: 'BAT', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 78, bat: 80, bowl: 15, pp: 81, death: 75, stat1Lbl: 'TECH', stat1: 'CLASS', stat2Lbl: 'U19', stat2: 'VC', tag: 'Classical Stroke-Maker · CSK Young Gun' },
  { id: 'p160', set: 'U1 // UNCAPPED BATTERS', name: 'Swastik Chikara', role: 'BAT', nat: 'IND', country: 'India', prev: 'RCB', base: 0.3, ovr: 77, bat: 79, bowl: 20, pp: 82, death: 79, stat1Lbl: 'SR', stat1: '165', stat2Lbl: 'UPT20', stat2: 'MVP', tag: 'UP T20 League Boundary Machine' },
  { id: 'p161', set: 'U1 // UNCAPPED BATTERS', name: 'Shubham Dubey', role: 'BAT', nat: 'IND', country: 'India', prev: 'RR', base: 0.3, ovr: 78, bat: 80, bowl: 12, pp: 74, death: 85, stat1Lbl: 'DEATH', stat1: '85', stat2Lbl: 'ARM', stat2: 'LEFT', tag: 'Lefty Lower-Order Finisher' },
  { id: 'p162', set: 'U1 // UNCAPPED BATTERS', name: 'Atharva Taide', role: 'BAT', nat: 'IND', country: 'India', prev: 'SRH', base: 0.3, ovr: 78, bat: 80, bowl: 45, pp: 82, death: 75, stat1Lbl: 'SR', stat1: '144', stat2Lbl: 'ARM', stat2: 'LEFT', tag: 'Aggressive Left-Handed Opener' },
  { id: 'p163', set: 'U1 // UNCAPPED BATTERS', name: 'Yash Dhull', role: 'BAT', nat: 'IND', country: 'India', prev: 'DC', base: 0.3, ovr: 77, bat: 79, bowl: 15, pp: 79, death: 75, stat1Lbl: 'CAP', stat1: 'U19WC', stat2Lbl: 'AVG', stat2: '35', tag: 'Fluent Classical Top-Order' },
  { id: 'p164', set: 'U1 // UNCAPPED BATTERS', name: 'Himmat Singh', role: 'BAT', nat: 'IND', country: 'India', prev: 'LSG', base: 0.3, ovr: 77, bat: 79, bowl: 30, pp: 76, death: 81, stat1Lbl: 'DEL', stat1: 'CAP', stat2Lbl: 'SR', stat2: '145', tag: 'Delhi Domestic Hard-Hitting Finisher' },
  { id: 'p165', set: 'U1 // UNCAPPED BATTERS', name: 'Manoj Bhandage', role: 'AR', nat: 'IND', country: 'India', prev: 'RCB', base: 0.3, ovr: 77, bat: 76, bowl: 74, pp: 74, death: 80, stat1Lbl: 'ROLE', stat1: 'AR', stat2Lbl: 'SIX', stat2: 'POWER', tag: 'Karnataka Clean-Hitting Seam AR' },
  { id: 'p166', set: 'U1 // UNCAPPED BATTERS', name: 'Vansh Bedi', role: 'WK', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 77, bat: 79, bowl: 10, pp: 76, death: 83, stat1Lbl: 'SR', stat1: '175', stat2Lbl: 'WK', stat2: 'FIN', tag: 'DPL Clean Strike Finisher' },
  { id: 'p167', set: 'U1 // UNCAPPED BATTERS', name: 'Andre Siddarth', role: 'BAT', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 76, bat: 78, bowl: 15, pp: 76, death: 77, stat1Lbl: 'AGE', stat1: '18', stat2Lbl: 'TN', stat2: 'STAR', tag: 'Tamil Nadu Rising Batter' },
  { id: 'p168', set: 'WK1 // GLOVEWORK', name: 'Vishnu Vinod', role: 'WK', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.3, ovr: 78, bat: 80, bowl: 10, pp: 80, death: 83, stat1Lbl: 'SR', stat1: '150', stat2Lbl: 'WK', stat2: 'HIT', tag: 'Kerala Muscular Keeper-Batter' },
  { id: 'p169', set: 'WK1 // GLOVEWORK', name: 'KS Bharat', role: 'WK', nat: 'IND', country: 'India', prev: 'KKR', base: 0.5, ovr: 77, bat: 76, bowl: 10, pp: 76, death: 74, stat1Lbl: 'EXP', stat1: 'TEST', stat2Lbl: 'GLOVE', stat2: '88', tag: 'Safe Indian Keeper & Anchor' },
  { id: 'p170', set: 'WK1 // GLOVEWORK', name: 'Narayan Jagadeesan', role: 'WK', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 78, bat: 79, bowl: 10, pp: 82, death: 75, stat1Lbl: 'HS', stat1: '277', stat2Lbl: 'PP', stat2: '82', tag: 'Record Domestic List-A Opener' },
  { id: 'p171', set: 'WK1 // GLOVEWORK', name: 'KL Shrijith', role: 'WK', nat: 'IND', country: 'India', prev: 'MI', base: 0.3, ovr: 76, bat: 78, bowl: 10, pp: 78, death: 79, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'WK', stat2: 'BAT', tag: 'Karnataka Left-Handed Keeper' },
  { id: 'p172', set: 'WK1 // GLOVEWORK', name: 'Luvnith Sisodia', role: 'WK', nat: 'IND', country: 'India', prev: 'KKR', base: 0.3, ovr: 76, bat: 78, bowl: 10, pp: 81, death: 77, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'PP', stat2: '81', tag: 'Lefty Keeper-Opener' },
  { id: 'p173', set: 'WK1 // GLOVEWORK', name: 'Kunal Singh Rathore', role: 'WK', nat: 'IND', country: 'India', prev: 'RR', base: 0.3, ovr: 76, bat: 77, bowl: 10, pp: 77, death: 78, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'WK', stat2: 'MID', tag: 'Rajasthan Lefty Finisher-WK' },
  { id: 'p174', set: 'WK1 // GLOVEWORK', name: 'Upendra Yadav', role: 'WK', nat: 'IND', country: 'India', prev: 'SRH', base: 0.3, ovr: 76, bat: 77, bowl: 10, pp: 76, death: 78, stat1Lbl: 'WK', stat1: 'SAFE', stat2Lbl: 'MID', stat2: '77', tag: 'Dependable Middle-Order WK' },
  { id: 'p175', set: 'U2 // UNCAPPED BOWL & AR', name: 'Zeeshan Ansari', role: 'BOWL', nat: 'IND', country: 'India', prev: 'SRH', base: 0.3, ovr: 79, bat: 22, bowl: 81, pp: 75, death: 80, stat1Lbl: 'SPIN', stat1: 'LEG', stat2Lbl: 'SRH', stat2: 'WICK', tag: 'Fearless Flighted Leg-Spinner' },
  { id: 'p176', set: 'U2 // UNCAPPED BOWL & AR', name: 'Eshan Malinga', role: 'BOWL', nat: 'OS', country: 'Sri Lanka', prev: 'SRH', base: 0.75, ovr: 81, bat: 15, bowl: 82, pp: 80, death: 84, stat1Lbl: 'SL', stat1: 'PACE', stat2Lbl: 'DEATH', stat2: '84', tag: 'Lethal Slingy Yorker Pacer' },
  { id: 'p177', set: 'U2 // UNCAPPED BOWL & AR', name: 'Gurjapneet Singh', role: 'BOWL', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 78, bat: 18, bowl: 79, pp: 82, death: 78, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'PACE', stat2: '140k', tag: 'Tall Left-Arm Swing Prospects' },
  { id: 'p178', set: 'U2 // UNCAPPED BOWL & AR', name: 'Kamlesh Nagarkoti', role: 'BOWL', nat: 'IND', country: 'India', prev: 'CSK', base: 0.3, ovr: 77, bat: 30, bowl: 79, pp: 80, death: 78, stat1Lbl: 'PACE', stat1: '146k', stat2Lbl: 'U19', stat2: 'JET', tag: 'Explosive High-Pace Athlete' },
  { id: 'p179', set: 'U2 // UNCAPPED BOWL & AR', name: 'Praveen Dubey', role: 'BOWL', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.3, ovr: 77, bat: 28, bowl: 78, pp: 74, death: 77, stat1Lbl: 'SPIN', stat1: 'LEG', stat2Lbl: 'ECO', stat2: '8.1', tag: 'Clever Googly Control Spinner' },
  { id: 'p180', set: 'U2 // UNCAPPED BOWL & AR', name: 'Tanush Kotian', role: 'AR', nat: 'IND', country: 'India', prev: 'RR', base: 0.3, ovr: 78, bat: 75, bowl: 78, pp: 77, death: 77, stat1Lbl: 'RANJI', stat1: 'MVP', stat2Lbl: 'SPIN', stat2: 'OFF', tag: 'Mumbai Off-Spin & Crisis Batter' },
  { id: 'p181', set: 'U2 // UNCAPPED BOWL & AR', name: 'Shams Mulani', role: 'AR', nat: 'IND', country: 'India', prev: 'MI', base: 0.3, ovr: 78, bat: 72, bowl: 79, pp: 77, death: 76, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'AR', stat2: 'MUM', tag: 'Mumbai All-Round Spin Anchor' },
  { id: 'p182', set: 'U2 // UNCAPPED BOWL & AR', name: 'Suryansh Shedge', role: 'AR', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.3, ovr: 80, bat: 80, bowl: 76, pp: 76, death: 86, stat1Lbl: 'SR', stat1: '220', stat2Lbl: 'SMAT', stat2: 'MVP', tag: 'SMAT Winning Power-Finisher & Seam' },
  { id: 'p183', set: 'U2 // UNCAPPED BOWL & AR', name: 'Satyanarayana Raju', role: 'BOWL', nat: 'IND', country: 'India', prev: 'MI', base: 0.3, ovr: 76, bat: 15, bowl: 78, pp: 79, death: 77, stat1Lbl: 'PACE', stat1: '140k', stat2Lbl: 'MI', stat2: 'SCOUT', tag: 'MI Pace Scouting Find' },
  { id: 'p184', set: 'U2 // UNCAPPED BOWL & AR', name: 'Abhinandan Singh', role: 'BOWL', nat: 'IND', country: 'India', prev: 'RCB', base: 0.3, ovr: 76, bat: 15, bowl: 77, pp: 78, death: 78, stat1Lbl: 'PACE', stat1: 'SEAM', stat2Lbl: 'RCB', stat2: 'BENCH', tag: 'UP Seam Bowling Prospect' },
  { id: 'p185', set: 'U2 // UNCAPPED BOWL & AR', name: 'Mohit Rathee', role: 'AR', nat: 'IND', country: 'India', prev: 'RCB', base: 0.3, ovr: 76, bat: 56, bowl: 78, pp: 75, death: 76, stat1Lbl: 'SPIN', stat1: 'LEG', stat2Lbl: 'AR', stat2: '78', tag: 'Wrist-Spinner & Handy Striker' },
  { id: 'p186', set: 'U1 // UNCAPPED BATTERS', name: 'Pyla Avinash', role: 'BAT', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.3, ovr: 77, bat: 79, bowl: 20, pp: 78, death: 82, stat1Lbl: 'SR', stat1: '170', stat2Lbl: 'ANDHRA', stat2: 'STAR', tag: 'Andhra Six-Hitting Middle Batter' },
  { id: 'p187', set: 'U1 // UNCAPPED BATTERS', name: 'Harnoor Singh', role: 'BAT', nat: 'IND', country: 'India', prev: 'PBKS', base: 0.3, ovr: 76, bat: 78, bowl: 15, pp: 80, death: 74, stat1Lbl: 'U19', stat1: 'OP', stat2Lbl: 'ARM', stat2: 'LEFT', tag: 'Stylish Left-Handed Top Order' },
  { id: 'p188', set: 'U1 // UNCAPPED BATTERS', name: 'Suyash Prabhudessai', role: 'BAT', nat: 'IND', country: 'India', prev: 'RCB', base: 0.3, ovr: 77, bat: 78, bowl: 28, pp: 76, death: 80, stat1Lbl: 'FIELD', stat1: '92', stat2Lbl: 'MID', stat2: 'BAT', tag: 'Goa Sharp All-Phase Finisher' },
  { id: 'p189', set: 'U1 // UNCAPPED BATTERS', name: 'Ricky Bhui', role: 'WK', nat: 'IND', country: 'India', prev: 'DC', base: 0.3, ovr: 76, bat: 78, bowl: 10, pp: 76, death: 77, stat1Lbl: 'RANJI', stat1: 'RUNS', stat2Lbl: 'WK', stat2: 'BAT', tag: 'Andhra Top Scorer & Keeper' },
  { id: 'p190', set: 'U1 // UNCAPPED BATTERS', name: 'Sheldon Jackson', role: 'WK', nat: 'IND', country: 'India', prev: 'KKR', base: 0.3, ovr: 76, bat: 78, bowl: 10, pp: 78, death: 76, stat1Lbl: 'EXP', stat1: 'RANJI', stat2Lbl: 'WK', stat2: '82', tag: 'Saurashtra Power Keeper' },
  { id: 'p191', set: 'B1 // CAPPED BATTERS', name: 'Bevon Jacobs', role: 'BAT', nat: 'OS', country: 'New Zealand', prev: 'MI', base: 0.3, ovr: 79, bat: 81, bowl: 25, pp: 76, death: 85, stat1Lbl: 'SR', stat1: '165', stat2Lbl: 'FIN', stat2: 'NZ', tag: 'Big NZ Power-Finisher · MI Pick' },
  { id: 'p192', set: 'WK1 // GLOVEWORK', name: 'Matthew Breetzke', role: 'WK', nat: 'OS', country: 'South Africa', prev: 'LSG', base: 0.75, ovr: 81, bat: 82, bowl: 10, pp: 84, death: 78, stat1Lbl: 'SA20', stat1: 'STAR', stat2Lbl: 'WK', stat2: 'OPEN', tag: 'SA20 Explosive Keeper-Opener' },
  { id: 'p193', set: 'P1 // EXPRESS PACE', name: 'Nuwan Thushara', role: 'BOWL', nat: 'OS', country: 'Sri Lanka', prev: 'RCB', base: 1.5, ovr: 82, bat: 15, bowl: 84, pp: 83, death: 87, stat1Lbl: 'SLING', stat1: '90', stat2Lbl: 'DEATH', stat2: '87', tag: 'Sling-Action Malinga Clone Yorkers' },
  { id: 'p194', set: 'P1 // EXPRESS PACE', name: 'Lizaad Williams', role: 'BOWL', nat: 'OS', country: 'South Africa', prev: 'MI', base: 0.75, ovr: 80, bat: 20, bowl: 81, pp: 81, death: 81, stat1Lbl: 'PACE', stat1: '142k', stat2Lbl: 'SA', stat2: 'SEAM', tag: 'Fiery South African Heavy Ball' },
  { id: 'p195', set: 'P1 // EXPRESS PACE', name: 'Naveen-ul-Haq', role: 'BOWL', nat: 'OS', country: 'Afghanistan', prev: 'LSG', base: 1.5, ovr: 83, bat: 20, bowl: 84, pp: 79, death: 87, stat1Lbl: 'CUTTER', stat1: '90', stat2Lbl: 'DEATH', stat2: '87', tag: 'Smart Slower-Ball & Death Operator' },
  { id: 'p196', set: 'P1 // EXPRESS PACE', name: 'Fazalhaq Farooqi', role: 'BOWL', nat: 'OS', country: 'Afghanistan', prev: 'RR', base: 1.5, ovr: 82, bat: 12, bowl: 83, pp: 87, death: 81, stat1Lbl: 'PP', stat1: '87', stat2Lbl: 'ARM', stat2: 'LEFT', tag: 'T20 WC Wicket-Chart Leader' },
  { id: 'p197', set: 'P1 // EXPRESS PACE', name: 'Kwena Maphaka', role: 'BOWL', nat: 'OS', country: 'South Africa', prev: 'RR', base: 0.75, ovr: 81, bat: 18, bowl: 82, pp: 82, death: 82, stat1Lbl: 'PACE', stat1: '146k', stat2Lbl: 'ARM', stat2: 'LEFT', tag: 'Teenage Left-Arm 146kph Tearaway' },
  { id: 'p198', set: 'P1 // EXPRESS PACE', name: 'Dushmantha Chameera', role: 'BOWL', nat: 'OS', country: 'Sri Lanka', prev: 'DC', base: 0.75, ovr: 80, bat: 22, bowl: 81, pp: 83, death: 79, stat1Lbl: 'PACE', stat1: '147k', stat2Lbl: 'PP', stat2: '83', tag: 'Express Sri Lankan New Ball Quick' },
  { id: 'p199', set: 'P1 // EXPRESS PACE', name: 'Alzarri Joseph', role: 'BOWL', nat: 'OS', country: 'West Indies', prev: 'RCB', base: 1.5, ovr: 81, bat: 34, bowl: 82, pp: 81, death: 82, stat1Lbl: 'PACE', stat1: '148k', stat2Lbl: 'BEST', stat2: '6/12', tag: 'Record 6/12 IPL Debut Bounce' },
  { id: 'p200', set: 'P1 // EXPRESS PACE', name: 'Gerald Coetzee', role: 'BOWL', nat: 'OS', country: 'South Africa', prev: 'GT', base: 1.5, ovr: 83, bat: 35, bowl: 84, pp: 82, death: 85, stat1Lbl: 'PACE', stat1: '149k', stat2Lbl: 'ENF', stat2: 'MID', tag: '149kph Enforcer Middle-Over Strike' },
  { id: 'p201', set: 'P1 // EXPRESS PACE', name: 'Dilshan Madushanka', role: 'BOWL', nat: 'OS', country: 'Sri Lanka', prev: 'MI', base: 1.0, ovr: 80, bat: 15, bowl: 81, pp: 84, death: 79, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'PP', stat2: '84', tag: 'Left-Arm Swing & Seam Mover' },
  { id: 'p202', set: 'P1 // EXPRESS PACE', name: 'Xavier Bartlett', role: 'BOWL', nat: 'OS', country: 'Australia', prev: 'PBKS', base: 0.75, ovr: 80, bat: 36, bowl: 81, pp: 85, death: 78, stat1Lbl: 'BBL', stat1: 'WICK', stat2Lbl: 'PP', stat2: '85', tag: 'Australian New-Ball Swing Merchant' },
  { id: 'p203', set: 'P1 // EXPRESS PACE', name: 'Matt Henry', role: 'BOWL', nat: 'OS', country: 'New Zealand', prev: 'LSG', base: 1.5, ovr: 84, bat: 30, bowl: 85, pp: 88, death: 81, stat1Lbl: 'ICC', stat1: 'TOP5', stat2Lbl: 'PP', stat2: '88', tag: 'Relentless New-Ball World Ranker' },
  { id: 'p204', set: 'P1 // EXPRESS PACE', name: 'Adam Milne', role: 'BOWL', nat: 'OS', country: 'New Zealand', prev: 'CSK', base: 1.0, ovr: 80, bat: 24, bowl: 81, pp: 82, death: 81, stat1Lbl: 'PACE', stat1: '149k', stat2Lbl: 'NZ', stat2: 'SPEED', tag: 'NZ Rapid 149kph Skiddy Pace' },
  { id: 'p205', set: 'P1 // EXPRESS PACE', name: 'Jhye Richardson', role: 'BOWL', nat: 'OS', country: 'Australia', prev: 'DC', base: 1.5, ovr: 81, bat: 36, bowl: 82, pp: 84, death: 81, stat1Lbl: 'AUS', stat1: 'PACE', stat2Lbl: 'SWING', stat2: '84', tag: 'Zippy Outswing & Lower Bat' },
  { id: 'p206', set: 'S1 // SPIN WIZARDS', name: 'Keshav Maharaj', role: 'BOWL', nat: 'OS', country: 'South Africa', prev: 'RR', base: 0.75, ovr: 82, bat: 42, bowl: 83, pp: 81, death: 78, stat1Lbl: 'ECO', stat1: '7.3', stat2Lbl: 'ICC', stat2: 'STAR', tag: 'World-Class Tactical Left-Arm Spin' },
  { id: 'p207', set: 'S1 // SPIN WIZARDS', name: 'Adil Rashid', role: 'BOWL', nat: 'OS', country: 'England', prev: 'SRH', base: 2.0, ovr: 86, bat: 32, bowl: 87, pp: 79, death: 82, stat1Lbl: 'ICC', stat1: 'NO.1', stat2Lbl: 'GOOG', stat2: '90', tag: 'World No.1 T20I Wrist-Spinner' },
  { id: 'p208', set: 'S1 // SPIN WIZARDS', name: 'Mujeeb Ur Rahman', role: 'BOWL', nat: 'OS', country: 'Afghanistan', prev: 'MI', base: 1.5, ovr: 82, bat: 28, bowl: 83, pp: 86, death: 78, stat1Lbl: 'PP', stat1: '86', stat2Lbl: 'MYST', stat2: '85', tag: 'Powerplay Mystery Finger Spinner' },
  { id: 'p209', set: 'S1 // SPIN WIZARDS', name: 'Akeal Hosein', role: 'BOWL', nat: 'OS', country: 'West Indies', prev: 'SRH', base: 1.0, ovr: 82, bat: 44, bowl: 83, pp: 87, death: 78, stat1Lbl: 'PP', stat1: '87', stat2Lbl: 'ECO', stat2: '7.1', tag: 'Powerplay Arm-Ball Slide Master' },
  { id: 'p210', set: 'AR1 // ALL-ROUNDERS', name: 'Jamie Overton', role: 'AR', nat: 'OS', country: 'England', prev: 'CSK', base: 1.5, ovr: 81, bat: 75, bowl: 80, pp: 78, death: 82, stat1Lbl: 'PACE', stat1: '144k', stat2Lbl: 'SR', stat2: '158', tag: 'Express English Finisher & Seam' },
  { id: 'p211', set: 'AR1 // ALL-ROUNDERS', name: 'Brydon Carse', role: 'AR', nat: 'OS', country: 'England', prev: 'SRH', base: 1.0, ovr: 81, bat: 70, bowl: 82, pp: 81, death: 82, stat1Lbl: 'PACE', stat1: '145k', stat2Lbl: 'HIT', stat2: 'AR', tag: '145kph Hit-Hard All-Rounder' },
  { id: 'p212', set: 'AR1 // ALL-ROUNDERS', name: 'Aaron Hardie', role: 'AR', nat: 'OS', country: 'Australia', prev: 'PBKS', base: 1.0, ovr: 80, bat: 79, bowl: 77, pp: 80, death: 78, stat1Lbl: 'BBL', stat1: 'LEAD', stat2Lbl: 'AR', stat2: 'SEAM', tag: 'Perth Scorchers Anchor All-Rounder' },
  { id: 'p213', set: 'AR1 // ALL-ROUNDERS', name: 'Kyle Mayers', role: 'AR', nat: 'OS', country: 'West Indies', prev: 'LSG', base: 1.0, ovr: 80, bat: 81, bowl: 74, pp: 88, death: 75, stat1Lbl: 'PP', stat1: '88', stat2Lbl: 'SIX', stat2: 'OPEN', tag: 'Explosive Left-Hand Powerplay Blaster' },
  { id: 'p214', set: 'AR1 // ALL-ROUNDERS', name: 'Sikandar Raza', role: 'AR', nat: 'OS', country: 'Zimbabwe', prev: 'PBKS', base: 1.0, ovr: 82, bat: 80, bowl: 80, pp: 78, death: 82, stat1Lbl: 'MYST', stat1: 'OFF', stat2Lbl: 'CLUT', stat2: '84', tag: 'T20I MVP Mystery Off-Spin + Clutch' },
  { id: 'p215', set: 'AR1 // ALL-ROUNDERS', name: 'Daryl Mitchell', role: 'AR', nat: 'OS', country: 'New Zealand', prev: 'CSK', base: 2.0, ovr: 83, bat: 84, bowl: 68, pp: 77, death: 82, stat1Lbl: 'AVG', stat1: '36', stat2Lbl: 'NZ', stat2: 'ANCHOR', tag: 'Big-Match Middle-Over Power Bat' },
  { id: 'p216', set: 'AR1 // ALL-ROUNDERS', name: 'Michael Bracewell', role: 'AR', nat: 'OS', country: 'New Zealand', prev: 'RCB', base: 1.0, ovr: 81, bat: 79, bowl: 79, pp: 77, death: 82, stat1Lbl: 'ARM', stat1: 'LEFT', stat2Lbl: 'OFF', stat2: '79', tag: 'Clutch Clean Off-Spin & Lefty Sixes' },
  { id: 'p217', set: 'B1 // CAPPED BATTERS', name: 'Finn Allen', role: 'BAT', nat: 'OS', country: 'New Zealand', prev: 'RCB', base: 1.5, ovr: 82, bat: 84, bowl: 10, pp: 92, death: 78, stat1Lbl: 'SR', stat1: '164', stat2Lbl: 'PP', stat2: '92', tag: 'First-Ball Attack Opener' },
  { id: 'p218', set: 'B1 // CAPPED BATTERS', name: 'Ben Duckett', role: 'BAT', nat: 'OS', country: 'England', prev: 'DC', base: 1.5, ovr: 83, bat: 85, bowl: 10, pp: 89, death: 79, stat1Lbl: 'SR', stat1: '155', stat2Lbl: 'SWEEP', stat2: 'PRO', tag: 'Fearless Bazball Switch-Hit Opener' },
  { id: 'p219', set: 'WK1 // GLOVEWORK', name: 'Shai Hope', role: 'WK', nat: 'OS', country: 'West Indies', prev: 'DC', base: 1.0, ovr: 81, bat: 82, bowl: 10, pp: 81, death: 79, stat1Lbl: 'AVG', stat1: '36', stat2Lbl: 'WK', stat2: '85', tag: 'Crisp Stroke-Maker & Sharp Keeper' },
  { id: 'p220', set: 'U2 // UNCAPPED BOWL & AR', name: 'Karim Janat', role: 'AR', nat: 'OS', country: 'Afghanistan', prev: 'GT', base: 0.75, ovr: 79, bat: 76, bowl: 79, pp: 77, death: 81, stat1Lbl: 'SR', stat1: '148', stat2Lbl: 'SEAM', stat2: '79', tag: 'Afghan All-Phase Pace All-Rounder' },
];

export const CAPPED_RETENTION_SLABS = [18, 14, 11, 18, 14];

export function calcRetentionCost(retainedIds = []) {
  let cappedIdx = 0;
  let total = 0;
  for (const id of retainedIds) {
    const player = RETENTION_POOL.find((p) => p.id === id);
    if (!player) continue;
    if (player.capped) {
      total += CAPPED_RETENTION_SLABS[cappedIdx] ?? 14;
      cappedIdx++;
    } else {
      total += 4;
    }
  }
  return total;
}

export function getBidIncrement(currentBid) {
  if (currentBid < 2) return 0.25;
  if (currentBid < 10) return 0.5;
  return 1.0;
}

export function selectAuctionPool(format = 'mega') {
  if (format === 'short') {
    // 30-player Blitz Short Auction (Marquee + Top Hype Stars)
    return AUCTION_POOL.filter((p) => p.set.startsWith('M1') || p.set.startsWith('M2') || p.ovr >= 86).slice(0, 30);
  }
  if (format === 'mini') {
    // 77-player Mini Auction (Matches official Dec 2025 IPL Mini-Auction slots)
    const sets = ['M1', 'M2', 'B1', 'AR1', 'WK1', 'P1', 'S1', 'U1', 'U2'];
    const picked = [];
    for (const s of sets) {
      picked.push(...AUCTION_POOL.filter((p) => p.set.startsWith(s)).slice(0, 9));
    }
    return picked.slice(0, 77);
  }
  // Full Mega Auction (220 listed players + 42 retentions = 262 real cricketers for full 18-25 squads)
  return AUCTION_POOL;
}

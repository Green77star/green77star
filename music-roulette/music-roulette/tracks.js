/* Titles and credits from label/artist YouTube listings; no media files are hosted. */
window.ROULETTE_TRACKS = [
["tu","Tu Mil Jaaye","King","Arijit Singh · Madhubanti Bagchi · Ed Sheeran","2026","BPZkZpGMpXA","video"],
["ji","Ji Ji Re Ji","Eetha","Shreya Ghoshal · Ajay-Atul","2026","0HPTMnDgH5U","video"],
["jhumka","Jhumka Patola","Yeh Prem Mol Liya","Shreya Ghoshal · Himesh Reshammiya","2026","wODprPLcgvo","video"],
["daddy","Daddy Cool (King Version)","King","Arijit Singh · Shilpa Rao · Sachin-Jigar","2026","Rm_HX-NAyAw","video"],
["afsaana","Afsaana Banaaya Aapne","Gunmaaster G9","Himesh Reshammiya · Asees Kaur","2026","u9MpnqWC6Xg","video"],
["mirch","Mirch Masala","Eetha","Shreya Ghoshal · Madhura Datar · Ajay-Atul","2026","I2-d9wjlNu4","video"],
["tum","Tum Jeene Ki Wajah Ho","Yeh Prem Mol Liya","Himesh Reshammiya · Vishal Mishra · Kumaar","2026","MUrXrQNh-Cs","video"],
["judi","Judi Jodi","Ramayana","A. R. Rahman · Shreya Ghoshal","2026","GlWE87W9EWg","lyric video"],
["dil","Dil Ke Theatre Meinn","Gunmaaster G9","Sunidhi Chauhan · Keshav Anand · Himesh Reshammiya","2026","PKZV_laVc2o","video"],
["leher","Leher","Cocktail 2","Arijit Singh · Pritam","2026","eh_5uIWqh2M","video"],
["tere","Tere Paas Main","Main Vaapas Aaunga","Deepali Sahay · A. R. Rahman","2026","k3AqQzW3cGI","video"],
["aari","Aari Aari","Dhurandhar: The Revenge","Shashwat Sachdev · Bombay Rockers · ensemble","2026","dESIGVxSSCE","video"],
["yeh","Yeh Kaisi Raat","Maa Behen","Shreya Jain · Akashdeep Sengupta","2026","Pp4BYgnxWDE","video"],
["romeo","O'Romeo","O'Romeo","Arijit Singh · Vishal Bhardwaj","2026","Zain27rh0Ms","lyric video"],
["kaun","Kaun Hai Woh","Baby Do Die Do","Mohit Chauhan · Arjun Iyer · Christina Andrew","2026","7QJnXJmNp3w","video"],
["jee","Jee Liya","Tu Yaa Main","Adarsh Gourav · Lothika","2026","joIwrkCNyvQ","video"],
["sajda","Sajda","Ikkis","Vishal Mishra · Asees Kaur","2025","DR2aYO1n71E","video"],
["gehra","Gehra Hua","Dhurandhar","Arijit Singh · Armaan Khan · Shashwat Sachdev","2025","i1o1p_DD6TU","official audio"],
["arz","Arz Kiya Hai","Coke Studio Bharat","Anuv Jain","2025","-BJt4fCAtZE","official audio"],
["khat","Khat","Independent","Navjot Ahuja","2025","l6E16JAk_Fs","lyric video"],
["saawan","Saawan Aaya Hai","Yeh Prem Mol Liya","Shreya Ghoshal · Keshav Anand","2026","A-G-OnSD8OA","video"],
["sindoor","Sindoor Se","Eetha","Ajay-Atul · Sneha","2026","2rsCmGk_zGw","video"],
["prem","Yeh Prem Mol Liya","Yeh Prem Mol Liya","Shreya Ghoshal · Nihal Tauro","2026","sPEcx5UBh6M","video"],
["mangal","Mangal Rang","Ramayana","A. R. Rahman · Arijit Singh · Shreya Ghoshal","2026","EF-7XiyKKKc","lyric video"],
["choozay","Choozay","Udta Teer","Emiway Bantai · Jigar Saraiya","2026","Z6R6-ovTuQU","video"],
["kar","Kar Mehnat","Ganesh: Dust to Stardust","Sonu Nigam · Junaid Kumar","2026","HXBNJ7SxZew","video"],
["phata","Phata Patakha","Nayyi Navelli","Madhubanti Bagchi · G. V. Prakash Kumar","2026","_JyTHUEG2U8","video"]
].map(([id,title,album,artist,year,video,type])=>({id,title,album,artist,year,video,type,url:"https://www.youtube.com/watch?v="+video}));
window.ROULETTE_MOODS = [
{id:"lively",label:"Lively",icon:"☀",title:"Good vibes only.",subtitle:"Turn up the color. Let the good times roll.",accent:"#ffaf45",accent2:"#ff467b",ink:"#2a1021",tracks:["jhumka","ji","mirch","prem","mangal","phata","daddy"]},
{id:"romantic",label:"Romantic",icon:"♥",title:"Heartbeats & high notes.",subtitle:"A little magic, a lot of melody.",accent:"#ff9fc3",accent2:"#e74388",ink:"#301025",tracks:["tu","leher","tum","saawan","afsaana","sindoor","judi"]},
{id:"reflective",label:"Reflective",icon:"◐",title:"Soft focus.",subtitle:"For the thoughts you don't need to put into words.",accent:"#b4b7ff",accent2:"#7564ef",ink:"#13172f",tracks:["tere","yeh","romeo","gehra","khat","arz"]},
{id:"exciting",label:"Exciting",icon:"ϟ",title:"Main character energy.",subtitle:"Big beats. Big mood. Big night.",accent:"#c2f96c",accent2:"#7a4bff",ink:"#19132c",tracks:["daddy","aari","choozay","kar","dil","mirch","phata"]},
{id:"chill",label:"Chill",icon:"≈",title:"Life in slow motion.",subtitle:"Take it easy and let the melody find you.",accent:"#74ead1",accent2:"#2e91c9",ink:"#0c2630",tracks:["jee","kaun","leher","arz","khat","saawan"]},
{id:"soulful",label:"Soulful",icon:"✦",title:"Soul on repeat.",subtitle:"Rich voices, deep feelings and timeless warmth.",accent:"#ffd58a",accent2:"#cb743e",ink:"#2a1b1e",tracks:["judi","mangal","sajda","kar","tere","sindoor","romeo"]}
];

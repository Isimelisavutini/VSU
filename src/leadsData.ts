// Researched 22 Dec 2026; western gaming and tourism businesses added 29 Dec 2026. One line each: id | name | kind | fit | why | next step | source key or link.
// "Fit" is a judgement about Virtual City. Listed companies and business groups have money and a reason to care,
// but none has said it is looking to invest in Virtual City.
export type LeadSeed = { id: string; name: string; kind: string; fit: string; why: string; next: string; url: string };

const SRC: Record<string, string> = {
  spx: 'https://www.spx.com.fj/Investing/Already-a-Shareholder/Listed-Entity-Financials',
  rbf: 'https://www.rbf.gov.fj/core-functions/financial-stability/financial-system-infrastructure/',
  hub: 'https://www.fbcnews.com.fj/business/50k-boost-for-innovators/',
  swc: 'https://www.rbf.gov.fj/media-note-fiji-innovation-hub-update-2/',
  ba: 'https://businessadvantageinternational.com/wp-content/uploads/WEB_BA-Fiji_2025_FNL.pdf',
  top: 'https://www.stackscan.com/country/fiji',
  groups: 'https://link.springer.com/article/10.1007/s12115-026-01221-0',
  fhlar: 'https://announcements.spx.com.fj/ftp/news/021728479.PDF',
  vc: 'https://www.openvc.app/country/Fiji',
  towers: 'https://fijisun.com.fj/news/business/270m-twin-developments-launched-to-transform-nadi-and-suva-skylines',
  gov4res: 'https://www.undp.org/pacific/press-releases/small-grants-initiative-soft-launches-fiji-lovoni-youth-leading-water-security-and-climate-resilience-initiative',
  pti: 'https://pacifictradeinvest.com/stories/focus/pti-australia-brings-pacific-enterprises-to-the-global-impact-investment-stage/',
};

const ROWS = `
ficl|Fiji Investment Corporation (FICL)|Investor|Strong|Focuses on local businesses with growth potential. Partnered with Australia’s Market Development Facility in July 2026 to get small businesses ready for investment.|Ask how businesses are selected and whether a new company can apply.|https://www.fbcnews.com.fj/news/plan-to-help-businesses-secure-finance/
yes|Young Entrepreneurship Scheme (YES)|Grant|Strong|Government grant of up to FJD 50,000 for innovative ideas. For Fijian citizens living in Fiji, aged 18 to 40. It has funded app development before.|Check you meet the age rule and whether applications are open.|https://www.mcttt.gov.fj/division/msme-fiji/young-entrepreneurship-scheme/
fih|Fiji Innovation Hub|Programme|Strong|Run with the Reserve Bank of Fiji. Coaching, mentors and introductions for startups; picked the local teams for the 2026 Startup World Cup.|Ask when the second Activator intake opens.|https://fijiinnovationhub.com/fiji-innovation-activator-2026/
bluecircle|Sustainable Pacific Blue Circle Fund|Grant|Strong|EU, UNCDF and UNDP programme launched in Suva in May 2026 for small businesses in blue economy, green economy and climate resilience. Your flood layer is the way in.|Ask whether a flood and climate mapping tool qualifies.|https://www.uncdf.org/article/9215/sustainable-pacific-blue-circle-fund-launched-to-strengthen-sustainable-businesses-across-the-pacific
fhl|Fijian Holdings (FHL)|Investor|Strong|iTaukei-owned investment company with holdings in tourism, property and media. Owns FHL Tower, your showcase.|Pitch as a customer first, then raise investment.|https://www.businessadvantagepng.com/fijian-holdings-fijis-indigenous-investor/
kontikicap|Kontiki Capital|Adviser|Strong|Suva investment bank, licensed by the Reserve Bank. Helps companies raise money and knows Fiji’s private investors.|Ask what they would need to see before introducing investors, and their fee.|https://kontiki.com.fj/
swc|Startup World Cup Fiji (Pegasus Tech Ventures)|Programme|Strong|Pitch competition that puts Fiji startups in front of investors. The first Fiji round was held in May 2026.|Ask the Innovation Hub how teams are chosen for 2027.|swc
kgf|Kinetic Growth Fund|Investor|Strong|Investment fund listed on the South Pacific Stock Exchange.|Ask the exchange or its manager whether it is making new investments.|spx
ath|Amalgamated Telecom Holdings (ATH)|Investor|Strong|Listed telecom group with businesses in Fiji and the region. Natural partner for a phone-based map.|Pitch data and mobile users first.|spx
vodafone|Vodafone Fiji|Investor|Strong|Mobile operator with its own digital services, including VitiKart and M-PAiSA.|Ask for the digital products team.|https://vodafone.com.fj/personal/vitikart-shop
bsplife|BSP Life Fiji|Investor|Strong|Large investor building three hotels with Fiji Airways, plus a big Suva property portfolio. Good showcase customer.|Offer a 3D showcase of one property.|https://kaori-media.com/posts/interview-with-mr-michael-nacola-managing-director-of-bsp-life-fiji
rbpatel|RB Patel Group|Investor|Strong|Listed company moving into property: a FJD 25 million Suva apartment block was announced in October 2026.|Offer to put the Knolly Street project on the map.|https://fijisun.com.fj/news/retail/rb-patel-invests-25m-in-suva-apartment-development
damodar|Damodar Group|Investor|Strong|Owns cinemas and Damodar City. A busy place people search for.|Offer a Damodar City showcase.|top
frontier|Frontier Investments|Investor|Strong|Developer of the planned 21-storey Tabua Tower in Suva.|Offer a 3D preview of the tower.|towers
nadibay|Nadi Bay Investments|Investor|Strong|Developer of The Koro Fiji in Martintar: 90 apartments and a 210-room hotel.|Offer a 3D preview of the project.|towers
fijiairways|Fiji Airways|Investor|Strong|Backs the Fiji Innovation Hub and is part of new hotel projects. Visitors are its business.|Pitch a visitor map for passengers.|hub
fnpf|Fiji National Provident Fund (FNPF)|Investor|Possible|Large local investor and owner in construction and property. Usually suits bigger, proven companies.|Approach as a property showcase customer first.|https://fletcherbuilding.com/news/fletcher-building-announces-fiji-divestment
utof|Unit Trust of Fiji|Investor|Possible|Licensed fund manager. Likely to want a proven company.|Ask whether it ever buys into unlisted companies.|rbf
fhlfund|FHL Fund Management|Investor|Possible|Licensed fund manager in the Fijian Holdings group.|Raise it in the FHL meeting.|rbf
tailevu|Tailevu Holdings|Investor|Possible|Tailevu province’s investment company. Says it is exploring new opportunities.|Ask to meet the General Manager.|https://www.investmentfiji.org.fj/article/tailevu-holdings-receives-provincial-award
rewa|Rewa Provincial Holding Company|Investor|Possible|Over FJD 16 million under management, with property projects and plans to grow its share investments.|Offer a showcase of its Suva properties.|https://www.fibc.org.fj/directory/business/rewa-provincial-holding-company/
cakaudrove|Cakaudrove Provincial Holdings|Investor|Possible|Provincial investment company and FHL shareholder.|Find the current manager.|fhlar
lovoni|Vanua ko Lovoni Investment|Investor|Possible|Community investment company and FHL shareholder.|Find the current contact.|fhlar
macuata|Macuata Provincial Council|Investor|Possible|FHL shareholder. Also a possible mapping customer.|Ask who handles its investments.|fhlar
baprov|Ba Provincial Council|Investor|Possible|Has a FJD 7 million, 10-year plan with investment projects across 21 districts.|Pitch district mapping first.|https://fijisun.com.fj/news/nation/ba-province-targets-7m-under-10-year-development-plan
yatulau|Yatu Lau Company|Investor|Possible|Investment company owned by the people of Lau.|Check it is still active and who leads it.|https://en.wikipedia.org/wiki/Akuila_Savu
vanuabalavu|Vanuabalavu Vision|Investor|Long shot|Community investment company formed in a 2018 merger.|Check it is still active.|https://en.wikipedia.org/wiki/Akuila_Savu
ttfb|iTaukei Trust Fund Board|Investor|Possible|One of the two largest FHL shareholders. Culture and place names are a shared interest.|Pitch a cultural and place-name layer.|fhlar
itab|iTaukei Affairs Board|Investor|Possible|The other largest FHL shareholder, and the link to provincial councils.|Ask about provincial mapping needs.|fhlar
matanataki|Matanataki Pacific Fund 1|Investor|Long shot|Won US$15 million from the Green Climate Fund in October 2026. Backs waste, farming, fisheries and low-impact tourism.|Ask whether tourism technology fits.|https://www.greenclimate.fund/portfolio/projects/fp319
goodreturn|Good Return|Investor|Long shot|Impact investor that mostly works through local lenders and backs women-led businesses.|Ask which Fiji lenders it works with.|pti
emiif|Emerging Markets Impact Investment Fund (Australia)|Investor|Long shot|Australian fund covering Fiji. Invests through other funds, not directly in startups.|Ask which Fiji funds it supports.|https://www.dfat.gov.au/sites/default/files/emiif-impact-study-external.pdf
vision|Vision Investments|Investor|Possible|Listed retail group.|Pitch store locations and offers on the map.|spx
cfl|Communications Fiji (CFL)|Investor|Possible|Listed media company with five radio stations. Could trade airtime for a stake or partnership.|Pitch a media partnership.|spx
ftv|Fiji Television|Investor|Possible|Listed broadcaster. News and weather could use 3D maps.|Offer a flood map demo for news.|spx
freebird|Free Bird Institute|Investor|Possible|Listed education company serving Japanese students in Fiji.|Pitch a student and visitor guide.|spx
fijicare|FijiCare Insurance|Investor|Possible|Listed insurer. Flood risk maps matter to insurers.|Pitch the Nadi flood layer.|spx
suninsurance|SUN Insurance|Investor|Possible|Listed insurer. Flood risk maps matter to insurers.|Pitch the Nadi flood layer.|spx
fmf|FMF Foods group|Investor|Possible|Listed food group; includes The Rice Company of Fiji and Atlantic & Pacific Packaging.|Pitch brand placement in the game.|spx
kontikifin|Kontiki Finance|Investor|Possible|Listed finance company.|Ask about business lending as well as investment.|spx
pleass|Pleass Global|Investor|Possible|Listed company that promotes sustainability.|Pitch a nature and tourism layer.|spx
pdm|Port Denarau Marina|Investor|Possible|Listed marina with heavy visitor traffic, now majority-linked to FHL.|Offer a marina showcase.|https://www.businessadvantagepng.com/fijian-holdings-fijis-indigenous-investor/
pgi|Pacific Green Industries|Investor|Long shot|Listed furniture maker.|Pitch only after stronger leads.|spx
tts|Toyota Tsusho (South Sea)|Investor|Possible|Listed vehicle company. Driving game and road data are the link.|Pitch branded cars in the game.|spx
vbh|VB Holdings|Investor|Long shot|Listed company.|Check its current business before approaching.|spx
tappoo|Tappoo Group|Investor|Possible|One of Fiji’s largest family businesses, with stores aimed at visitors.|Pitch store locations for tourists.|top
motibhai|Motibhai Group|Investor|Possible|Family group behind Prouds, with airport and town stores.|Pitch store locations for tourists.|https://www.motibhai.com/
punjas|Punjas|Investor|Possible|Large family food manufacturer.|Pitch brand placement in the game.|top
cjpatel|CJ Patel Group|Investor|Possible|Large Suva-based group.|Find the business development contact.|top
vinod|Vinod Patel Group|Investor|Possible|Family hardware and building supplies group with over 2,000 staff.|Pitch store finder and building projects.|https://www.linkedin.com/company/vinodpatelgroup
manubhai|RC Manubhai|Investor|Possible|Hardware company with 11 outlets across Fiji.|Pitch store finder and building projects.|https://fijinzbc.org.fj/members
reddy|Reddy Group (Tanoa Hotels)|Investor|Possible|Family investment group with eight hotels in Fiji, Samoa and Tonga.|Offer a Tanoa hotel showcase.|https://en.wikipedia.org/wiki/Reddy_Group
carpenters|Carpenters Properties|Investor|Possible|Behind the Hilton Garden Inn project in Suva.|Offer a showcase of its Suva buildings.|ba
haripunja|Hari Punja & Sons|Investor|Possible|Behind the Rydges Wailoaloa resort project.|Offer a resort showcase.|ba
bsp|BSP Fiji|Bank|Possible|Bank. Lends rather than buys shares.|Ask about small business loans.|https://www.bsp.com.fj/business-banking/business-accounts-cards/business-current-account/
fdb|Fiji Development Bank|Bank|Strong|Government-owned bank that put FJD 50,000 into the Innovation Hub in August 2026.|Ask about startup and small business loans.|hub
hfc|HFC Bank|Bank|Possible|Gave FJD 50,000 to the Innovation Hub in September 2026.|Ask about startup support when you open the account.|https://www.fbcnews.com.fj/news/50k-boost-for-fiji-startups/
mastercard|Mastercard|Programme|Long shot|Partner in the Fiji Innovation Hub.|Reach it through the Hub.|hub
fijistock|FijiStock Brokers|Adviser|Possible|Licensed stockbroker with investor clients.|Ask about private share offers.|rbf
sunstock|Sun Stockbrokers|Adviser|Possible|Licensed stockbroker.|Ask about private share offers.|rbf
fhlstock|FHL Stockbrokers|Adviser|Possible|Licensed investment adviser and broker in the FHL group.|Ask about private share offers.|rbf
spxchange|South Pacific Stock Exchange|Adviser|Possible|Fiji’s only licensed exchange. Has a directory of licensed investment advisers.|Use the adviser directory.|https://www.spx.com.fj/Listing/Investment-Adviser-Directory
smergers|SMERGERS Fiji listings|Investor|Possible|Website listing individual buyers and investors in Suva, Lautoka and the West, mostly up to about US$44,000. Not checked, so be careful.|Verify anyone before sharing documents.|https://www.smergers.com/startup-investors-in-fiji/c1876x144i/
tourism|Tourism Micro and Small Enterprise Fund|Grant|Possible|Ministry of Tourism pilot grant of up to FJD 25,000 for Fijian-owned tourism businesses. The 2026–27 round closed on 30 September 2026.|Ask about the next round.|https://www.resortsupportfiji.com/news/
blp|Business Link Pacific|Grant|Possible|New Zealand-funded small grants and matched funding. Its site says no new applications are being taken now.|Ask Business Assistance Fiji to tell you when it reopens.|https://businesslinkpacific.com/grants
nes|National Export Strategy Programme|Grant|Possible|Government grant raised to a maximum of FJD 150,000 to help Fiji businesses export.|Ask whether selling software overseas counts.|https://fijiglobalnews.com/fiji-boosts-grants-for-startups-and-msmes-with-urban-expansion-and-export-aims
youthgrant|Ministry of Youth and Sports grants|Grant|Possible|Up to FJD 5,000 for young people and youth groups with business ideas. The 2026 round closed in October.|Ask about next year’s round and the age rule.|https://www.fbcnews.com.fj/news/youth-urged-to-apply-for-grants-before-october/
gradgrant|Graduate Business Start-Up Grant (FCEF and TSLS)|Grant|Long shot|FJD 5,000 start-up grant for graduates.|Check who counts as a graduate.|https://www.fbcnews.com.fj/?p=769540
drua|Drua Innovation Small Grant Scheme (UNDP)|Grant|Possible|Funded eight entrepreneurs in 2024 for disaster-aware development.|Ask UNDP whether another round is planned.|https://www.undp.org/node/484026
gov4res|Gov4Res Small Grants (Fiji Government and UNDP)|Grant|Possible|Started in July 2026 for community climate resilience projects.|Partner with a flood-prone community.|gov4res
gefsgp|GEF Small Grants Programme (UNDP Fiji)|Grant|Long shot|Funds community environment projects, usually through organisations.|Partner with an NGO.|https://www2.fundsforngos.org/innovation/call-for-project-concepts-on-chemicals-and-waste-management-in-fiji/
vuvale|Vuvale Community Grants (Australian High Commission)|Grant|Long shot|Community development projects. The latest round closed on 11 December 2026.|Partner with a community group for the next round.|https://www2.fundsforngos.org/listing/open-doors-to-funding-embassy-grants-for-ngos-and-community-initiatives/
dap|Direct Aid Program (Australian High Commission)|Grant|Long shot|Up to AUD 60,000, for non-profit community groups in the 2025 round.|Only with a non-profit partner.|https://www2.fundsforngos.org/health-2/open-call-australian-governments-direct-aid-program-fiji/
ggp|Japan GGP grants (Embassy of Japan)|Grant|Long shot|Funds schools, health and community projects.|Only with a school or community partner.|https://www.fj.emb-japan.go.jp/itprtop_en/index.html
athfoundation|Vodafone ATH Foundation|Grant|Possible|Grants for business projects run by registered women’s and youth groups.|Partner with a youth group on photo reporting.|https://www.vodafone.com.fj/foundation/what-we-fund/sustainable-funding
fijiwater|FIJI Water Foundation|Grant|Possible|Shared FJD 2.2 million among 16 organisations in December 2026, including disaster preparedness.|Pitch flood maps with a community partner.|https://fijisun.com.fj/news/nation/16-organisations-share-22m-in-fiji-water-grants
prf|Pacific Resilience Facility|Grant|Long shot|Regional fund for climate adaptation. Aimed at countries and communities.|Watch for calls that include local mapping.|https://islandsbusiness.com/pacnews/pacnews-one-08-october-2026/
gggi|GGGI Pacific Greenpreneurs|Programme|Possible|Trained and funded 27 Fiji green businesses in 2023, sharing US$350,000.|Ask whether it is running again.|https://islandsbusiness.com/news-break/27-fiji-greenpreneurs-graduate-receive-350k-in-grants/
pdep|Pacific Digital Economy Programme|Programme|Possible|Funded by the EU, Australia and New Zealand; pays for the Innovation Hub. Its page shows December 2026, so check it is continuing.|Ask what follows in 2027.|https://www.undp.org/pacific/projects/pacific-digital-economy-programme
mdf|Market Development Facility (Australia)|Programme|Strong|Working with FICL to get investment into small Fiji businesses.|Ask for help getting investment-ready.|https://marketdevelopmentfacility.org/wp-content/uploads/2026/07/FICL-AND-MDF-PARTNER-TO-UNLOCK-IMPACT-INVESTMENT-OPPORTUNITIES-FOR-FIJIAN-MSMEs.pdf
undp|UNDP Pacific Office in Fiji|Programme|Possible|Runs several of the funds on this list from Suva.|Ask who covers digital and disaster risk.|gov4res
uncdf|UNCDF Pacific|Programme|Possible|Co-runs the Blue Circle Fund and the digital economy programme.|Ask about support for digital startups.|https://pacific.scoop.co.nz/2026/07/the-digital-horizon-why-the-pacifics-blue-economy-depends-on-new-financial-architecture/
eu|European Union Delegation for the Pacific|Programme|Long shot|Funds the Blue Circle Fund and digital economy programme.|Apply through those programmes.|https://www.uncdf.org/article/9215/sustainable-pacific-blue-circle-fund-launched-to-strengthen-sustainable-businesses-across-the-pacific
nzhc|New Zealand High Commission, Suva|Programme|Long shot|Funds resilience and business support in Fiji.|Ask which programme suits a mapping startup.|gov4res
adb|Asian Development Bank, Pacific|Programme|Possible|Backs FICL’s Frontier scheme and pays for digital twin projects in the region.|Ask about digital twin pilots in Fiji.|https://apctt.org/consolidated-reply-query-8-leveraging-digital-twins-climate-action-resilience-asia-pacific
psdi|ADB Pacific Private Sector Development Initiative|Programme|Long shot|New phase started in October 2026. Works on business rules and access to finance, not direct funding.|Follow its news.|https://www.fbcnews.com.fj/news/adb-launches-12-85-million-pacific-business-initiative/
cdri|Coalition for Disaster Resilient Infrastructure|Programme|Long shot|Funds research fellowships, including digital twins for disaster risk.|Team up with a university.|https://apctt.org/sites/default/files/attachment/2026-04/J_CR%20Query%208_%20Digital_Twin_FN1_4.pdf
pti|Pacific Trade Invest Australia|Programme|Strong|Took six Pacific ventures to pitch to global investors in Sydney in March 2026.|Ask how to join the next Pacific Showcase.|pti
iis|Impact Investment Summit Asia Pacific|Programme|Possible|The Sydney event where the Pacific Showcase is held.|Go through Pacific Trade Invest.|https://impactinvestmentsummit.com/2026-impactconnect/
nurture|Nurture Change Business Leaders Retreat|Programme|Possible|Business event in Fiji that hosted the 2026 Startup World Cup.|Ask about startup places for 2027.|swc
creativehq|Creative HQ|Programme|Possible|New Zealand startup agency that helps run the Innovation Hub.|Meet it through the Hub.|swc
invfiji|Investment Fiji|Programme|Possible|Government investment agency; runs the Prime Minister’s business awards.|Ask to be listed as an investment opportunity.|https://www.investmentfiji.org.fj/article/tailevu-holdings-receives-provincial-award
baf|Business Assistance Fiji|Programme|Possible|Local partner for Business Link Pacific grants.|Ask to join its contact list.|https://businessassistancefiji.com/news-events/
nadichamber|Nadi Chamber of Commerce and Industry|Programme|Strong|Represents Nadi businesses and has pushed hard for action on flooding.|Ask to show the flood simulation at a members’ meeting.|https://fijisun.com.fj/news/business/nadi-businesses-demand-action-after-flood-project-funding
lautokachamber|Lautoka Chamber of Commerce and Industry|Programme|Possible|Represents Lautoka businesses and works to attract investment to the city.|Ask for introductions to business owners.|https://www.fbcnews.com.fj/?p=764371
fcef|Fiji Commerce and Employers Federation|Programme|Possible|Main employers’ group; meets many business owners in one place.|Ask about membership and events.|https://www.fbcnews.com.fj/?p=769540
fibc|Fiji Indigenous Business Council|Programme|Strong|Network and directory of iTaukei businesses.|Join and ask for introductions.|https://www.fibc.org.fj/directory/business/rewa-provincial-holding-company/
fnzbc|Fiji New Zealand Business Council|Programme|Possible|Over 170 members, including BSP Life, Motibhai and RB Patel.|Join and present at an event.|https://fijinzbc.org.fj/members
apibc|Australia Pacific Islands Business Council|Programme|Possible|Links Pacific ventures with Australian business.|Ask about events in 2027.|https://apibc.org.au/2026/pacific-ventures-make-their-pitch-at-impact-investment-forum/
pipso|Pacific Islands Private Sector Organisation|Programme|Possible|Regional business body that has linked Fiji businesses with impact investors.|Ask about current investor programmes.|https://www.pipso.org.fj/news/news/press-release/2017-2/introducing-fijis-social-enterprises-impact-investment/
spc|Pacific Community (SPC), ocean literacy team|Programme|Strong|Its ocean science centre works on ocean literacy and supported the 2026 Veivueti Kids Ocean Conference in Suva. A customer for a monthly awareness plan, and a possible data partner.|Send the partner version of the proposal and offer a small ocean pilot with one school.|https://pccos.spc.int/
challenge|Challenge Group|Investor|Possible|Lautoka group behind the planned Challenge City: an 80-room hotel, shops and a function centre.|Visit its Lautoka office and ask who leads the Challenge City project.|https://www.fijitimes.com.fj/company-invests-in-a-new-development-project/
gaminglounge|The Gaming Lounge, Magical Fun House|Customer|Strong|Gaming venue in Namaka, Nadi, with PlayStation, virtual reality sets and an indoor playroom.|Visit after 2 pm and ask the manager to try Virtual City on one screen.|https://www.fbcnews.com.fj/?p=747874
rosie|Rosie Travel Group|Investor|Possible|Family tour company that served over 200,000 overseas visitors in 2025. Also runs two island resorts.|Offer a virtual preview of one tour.|https://www.fijitimes.com.fj/family-dream-turns-tourism-giants/
kimaya|Kimaya Fiji|Investor|Possible|Runs Tour Managers Fiji and the Yatule and Hideaway resorts.|Offer a 3D preview of one resort.|https://www.fijitimes.com.fj/group-invests-heavily-in-ops-and-people/
southsea|South Sea Cruises Group|Investor|Possible|Cruise and ferry company sailing from Port Denarau to the islands. Owned by Fijian Holdings.|Offer a 3D preview of one island route.|https://www.fijitimes.com.fj/?p=926540
sleepinggiant|Garden of the Sleeping Giant|Customer|Possible|Garden attraction below the Sabeto Range in Nadi. A bee attraction opened there in 2026.|Ask who runs the garden and offer a small 3D walk-through.|https://fijisun.com.fj/living/travel/sleeping-giant-gets-bee-experience
vudamarina|Vuda Marina|Customer|Possible|Marina between Nadi and Lautoka, used by visiting yachts.|Offer a 3D marina guide for arriving yachts.|https://www.fijimarinas.com/vuda-fiji-expansion-super-yacht/
kidzcode|Kidz Code Camp|Customer|Possible|Robotics and coding camp for children in Martintar, Nadi.|Check it is still running, then offer a class where children build a place for the game.|https://fiji.travel/deals-and-offers/experiences/kids-code-camp
startupboot|Startupbootcamp Australia|Investor|Long shot|Accelerator that lists Fiji among many countries it accepts.|Check the current programme theme.|vc
ixcel|I XCEL|Investor|Long shot|UK startup studio listing Fiji; US$25,000 to 100,000.|Check it carefully before sharing documents.|vc
supercap|Super Capital VC|Investor|Long shot|Technology fund listing Fiji; US$50,000 to 300,000.|Check it carefully before sharing documents.|vc
mempool|Mempool Ventures|Investor|Long shot|Early-stage technology fund listing Fiji; US$10,000 to 100,000.|Check it carefully before sharing documents.|vc
`;

export const LEAD_SEEDS: LeadSeed[] = ROWS.trim().split('\n').map((row) => {
  const [id, name, kind, fit, why, next, src] = row.split('|');
  return { id, name, kind, fit, why, next, url: SRC[src] ?? src };
});

// Wording we got wrong before: swapped in saved copies too, unless the user has edited it.
export const CORRECTED: Record<string, string> = {
  'Runs ADB’s Frontier scheme, which puts risk capital into small businesses in a way similar to venture capital. Also partnered with Australia’s Market Development Facility in July 2026.':
    'Focuses on local businesses with growth potential. Partnered with Australia’s Market Development Facility in July 2026 to get small businesses ready for investment.',
  'Ask for the Frontier criteria and whether a new company can apply.': 'Ask how businesses are selected and whether a new company can apply.',
};

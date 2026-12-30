# text -> phonemes for Kokoro (misaki), with Pakistani names, Urdu food words, phone numbers and sound words
import re
from misaki import en,espeak
RAW='''Abbu ˈʌbu;Abdul ˈʌbdəl;Abu ˈʌbu;Adnan ədnˈɑn;Ahmed ˈɑhmɛd;Akram ˈʌkɹəm;Ali ˈɑli;Alaikum əlˈAkʊm;Walaikum wˈɑlAkʊm;assalam əsəlˈɑm;Alamgiri ˌɑləmɡˈiɹi;Aliya ˈɑlijə;Alvi ˈʌlvi;Amma ˈʌmɑ;Ammi ˈʌmi;Amna ˈʌmnə;Anwar ˈʌnwɑɹ;Areeba əɹˈibə;Asad ˈʌsəd;Baloch bəlˈOʧ;Balochi bəlˈOʧi;Barkat bˈʌɹkət;Bashir bəʃˈiɹ;Bilal bɪlˈɑl;Chiniot ʧɪnjˈOt;Dada dˈɑdɑ;Dadi dˈɑdi;Danish dˈɑnɪʃ;Daniyal dˌɑnijˈɑl;Danyal dɑnjˈɑl;Edhi ˈidi;Fahad fˈɑhəd;Faisal fˈAsəl;Faisalabad fˌAsələbˈɑd;Fajr fˈʌʤəɹ;Farah fˈʌɹə;Faraz fəɹˈɑz;Farhan fəɹhˈɑn;Farooq fəɹˈuk;Fawad fəwˈɑd;Ferozepur fəɹˌOzpˈʊɹ;Gujrat ɡʊʤɹˈɑt;Gul ɡˈʊl;Gulberg ɡˈʊlbəɹɡ;Gulshan ɡˈʊlʃən;Iqbal ɪkbˈɑl;Hamid hˈɑmɪd;Hamza hˈʌmzə;Hassan hˈʌsən;Hira hˈiɹə;Hunza hˈʊnzə;Imran ɪmɹˈɑn;Imtiaz ˌɪmtijˈɑz;Islamabad ɪslˌɑməbˈɑd;Jan ʤˈɑn;Junaid ʤʊnˈAd;Kallar kˈʌləɹ;Kahar kəhˈɑɹ;Kamal kəmˈɑl;Kamil kˈɑmɪl;Kamran kɑmɹˈɑn;Karela kəɹˈAlə;Karim kəɹˈim;Karimabad kəɹˌiməbˈɑd;Kashif kˈɑʃɪf;Khadija kədˈiʤə;Khalid kˈɑlɪd;Khalil kəlˈil;Kiran kˈɪɹən;Madina mədˈinə;Mahnoor mˌɑnˈʊɹ;Malik mˈʌlɪk;Malook məlˈuk;Mariam mˈʌɹjəm;Maryam mˈʌɹjəm;Mehwish mˈAvɪʃ;Mubarak mʊbˈɑɹək;Murree mˈʌɹi;Nadeem nədˈim;Nadia nˈɑdiə;Nani nˈɑni;Nana nˈɑnɑ;Naran nəɹˈɑn;Naveed nəvˈid;Nazia nˈɑziə;Noman nOmˈɑn;Noor nˈʊɹ;Pakistan pˌɑkɪstˈɑn;Pakistani pˌɑkɪstˈɑni;Quetta kwˈɛtə;Qureshi kʊɹˈAʃi;Rashid ɹəʃˈid;Rauf ɹəˈuf;Raza ɹəzˈɑ;Rehman ɹɛhmˈɑn;Rida ɹˈɪdə;Roshnai ɹOʃnˈI;Rukhsana ɹʊksˈɑnə;Sadia sˈɑdiə;Saeed səˈid;Saima sˈImə;Sattar sətˈɑɹ;Shakar ʃˈʌkəɹ;Parh pˈʌɹ;Sialkot siˈɑlkOt;Siddiqui sɪdˈiki;Sumbal sˈʊmbəl;Sukkur sˈʌkəɹ;Sunil sʊnˈil;Tahir tˈɑhɪɹ;Tahira tˈɑhɪɹə;Tariq tˈɑɹɪk;Usman ʊsmˈɑn;Vaneeza vənˈizə;Waleed wəlˈid;Waqas wəkˈɑs;Yasir jˈɑsɪɹ;Yousaf jˈusʊf;Zafar zˈʌfəɹ;Zahid zˈɑhɪd;Zainab zˈAnəb;Zaman zəmˈɑn;Zara zˈɑɹə;Zoya zˈOjə;Zubair zʊbˈAɹ;Rabia ɹˈɑbiə;daal dˈɑl;aloo ˈɑlu;ajwain ʌʤwˈIn;karahi kəɹˈɑhi;dhaniya dˈʌnijə;pakoray pəkˈOɹA;baji bˈɑʤi;jamun ʤˈɑmən;gulab ɡʊlˈɑb;mehndi mˈɛndi;kheer kˈiɹ;khurma kˈʊɹmɑ;chawal ʧˈɑwəl;Siobhan ʃɪvˈɔn;Brrr bɹːː;Shhh ʃːː;Zzz zːː;Sssss sːː;Thhh θːː;irty ˈɜɹTi;irteenth ɜɹtˈinθ;ird ˈɜɹd;ree ɹˈi;tation tˈAʃən;treet tɹˈit;ialkot iˈɑlkOt;Tirty tˈɜɹTi;knee nˈi;choo ʧˈu;vawn vˈɔn'''
LEX=dict(x.strip().split(' ') for x in RAW.split(';'))
LEX={k.lower():v for k,v in LEX.items()}
def gb(p):
    p=p.replace('T','t').replace('O','Q').replace('ɜɹ','ɜː')
    p=re.sub(r'əɹ$','ə',p);p=re.sub(r'ɑɹ$','ɑ',p);p=re.sub(r'iɹ$','ɪə',p);p=re.sub(r'ʊɹ$','ʊə',p);p=re.sub(r'ʌɹ$','ʌ',p);p=re.sub(r'ʌɹ(?=[kɡ])','ɜː',p) if False else p
    p=p.replace('ɑ','ɑː').replace('ɔ','ɔː');p=re.sub(r'(?<=[ˈˌ])([^ˈˌəɑɪʊʌɔɛ]*?)([iu])(?!ː|$)',r'\1\2ː',p)
    return p
D='zero one two three four five six seven eight nine'.split()
sp=lambda s:' '.join(D[int(c)] for c in s if c.isdigit())
def norm(t):
    t=re.sub(r'(?<![\d,.])0\d{2,3}(?:[, ]+\d{3,4}){1,2}\b',lambda m:', '.join(sp(g) for g in re.findall(r'\d+',m.group(0))),t)
    t=re.sub(r'(?<![\d,.])0\d{2,}\b',lambda m:sp(m.group(0)),t); t=re.sub(r'(?<![\d,.])\d{5}\b(?!,)',lambda m:sp(m.group(0)),t)
    t=re.sub(r'\bTL-(\d+)',lambda m:'T L, '+sp(m.group(1)),t); t=re.sub(r'\bF-T-([\d-]+)',lambda m:'F, T, '+sp(m.group(1)),t)
    t=re.sub(r'\bk-now\b','k, know',t,flags=re.I);t=re.sub(r'\bK-nee\b','k, knee',t)
    return t
G={}
def ph(t,acc):
    if acc not in G: G[acc]=en.G2P(trf=False,british=acc=='uk',fallback=espeak.EspeakFallback(british=acc=='uk'))
    t=norm(t)
    def r(m):
        w=m.group(0);k=w.lower()
        if k=='danish' and re.match(r'\s+(biscuit|people)',t[m.end():]) or k=='jan' and re.match(r'\s+\d',t[m.end():]): return w
        if k not in LEX or (k in('jan','ali','dar') and w.islower()): return w
        return f'[{w}](/{LEX[k] if acc=="us" else gb(LEX[k])}/)'
    return re.sub(r'[❓]','',G[acc](re.sub(r'[A-Za-z]+',r,t))[0])

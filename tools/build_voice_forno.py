"""Frasi del timer (sounds/forno), voce Piper it_IT-paola-medium (CC0).
  python3 tools/build_voice_forno.py sounds/forno   (con il modello .onnx nella cartella corrente)"""
import wave,subprocess,json,os,sys,re,unicodedata,warnings; warnings.filterwarnings('ignore')
from piper import PiperVoice, SynthesisConfig
O=sys.argv[1]; os.makedirs(O,exist_ok=True); V=PiperVoice.load('it_IT-paola-medium.onnx'); C=SynthesisConfig(length_scale=1.06)
AF=('silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
 'highpass=f=140,equalizer=f=2800:t=q:w=1.1:g=5,acompressor=threshold=-26dB:ratio=6:attack=4:release=70:makeup=9dB,volume=11dB,alimiter=limit=0.94:level=disabled,apad=pad_dur=0.04')
def slug(n): return re.sub(r'[^a-z0-9]+','-',unicodedata.normalize('NFKD',n.lower()).encode('ascii','ignore').decode()).strip('-')
P={'_p':'Pizzaiolo!','_k':'Kebabbaro!','_for':'Fuori dal forno, adesso!','_oil':'Fuori dall’olio, adesso!','_time':'Tempo finito, controlla adesso!','_giu':'Butta giù','_ini':'Inizia','_e':'e','_con':'adesso, così esce con la pizza!','_piz':'Fai la pizza adesso: la cucina è partita, così escono insieme!','_fred':'C’è un ordine pronto che si raffredda!','_test':'Pizzaiolo! Pizza fuori dal forno, adesso!'}
N={'Pizza':'','Pizza Maxi':'','Pizza Baby':'Pizza bèbi','Calzone':'','Focaccia':'','Pane':'','Piadina':'','Panino':'','Carne kebab':'Carne chebàb','Burger':'Bùrgher','Chicken burger':'Cìcken bùrgher','Falafel':'','Wurstel':'Vùrstel','Melanzane':'','Zucchine':'','Peperoni':'','Verdure miste':'','Patate al forno':'','Altro':'Timer',
 'Patatine':'','Patatine Fritte':'','Patatine Grigliate':'','Anelli di Cipolla':'','Calamari':'','Crocchette di Patate':'','Mozzarelline':'','American Fries':'American fràis','Cheddar Fries':'Ceddar fràis','Cheddar Stikes':'Ceddar stics','Cheddar Sticks':'Ceddar stics','Panzerotto':'','Panzerotti':'','Cheddar al Peperone':'Ceddar al peperone','Formaggio al Peperone':'','Chicken Tender':'Cìcken tènder','Nuggets':'Nàghets','Fritto Misto':'','Olive Ascolane':'','Arancini':'','Supplì':'','Alette di Pollo':'','Jalapeno':'Chalapègno'}
for k,t in list(P.items())+[(slug(n),(s or n)+('.' )) for n,s in N.items()]:
  with wave.open('/tmp/a.wav','wb') as f: V.synthesize_wav(t,f,syn_config=C)
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/a.wav','-af',AF,'-ac','1','-ar','22050','-b:a','56k',f'{O}/{k}.mp3'],check=True)
json.dump(sorted(list(P)+[slug(n) for n in N]),open(O+'/index.json','w'))

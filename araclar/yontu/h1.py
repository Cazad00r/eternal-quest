from prev import *
base=macro('male',0.12,0.8,0.42,0.7)
for h in ['long01','bob01','bob02','short03','culturalibre_hair_05','toigo_inverted_bob','toigo_curled_under_bob','culturalibre_hair_01']:
    json.dump(person(base,'skin_young_caucasian_male.jpg',h,'grey','eyebrow001'),open('/tmp/dev/hum/'+h+'.json','w'))

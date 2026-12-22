from hair import *
def ex(n,v): return {f'expression/units/caucasian/{x}':v for x in ([n.replace('*',a) for a in ('left','right')] if '*' in n else [n])}
hero=dict(w=mix(macro('male',0.12,0.8,0.42,0.7),{'head/head-square':.25,'chin/chin-width-incr':.25,'chin/chin-prominent-incr':.25,'forehead/forehead-temple-incr':.0,'eyebrows/eyebrows-trans-down':.35,'eyebrows/eyebrows-trans-forward':.3,'nose/nose-scale-horiz-decr':.35,'nose/nose-width3-decr':.25,'nose/nose-point-up':.1,'mouth/mouth-scale-horiz-decr':.1},L('cheek/cheek-bones-incr',.5),L('cheek/cheek-volume-decr',.35),L('eyes/eye-height1-decr',.5),L('eyes/eye-height2-decr',.75),L('eyes/eye-height3-decr',.5),L('eyes/eye-scale-incr',.12),ex('eye-*-closure',.13),ex('eye-*-slit',.25),ex('eyebrows-*-down',.25)),
 skin='skin_young_caucasian_male.jpg',eyes='eyes_green.png',iris='#4f5a3c',brow='eyebrow009',hc=['#2a1810','#4d2f1d','#7a5233'],beard=.5,tone='#c4926f',hair=shoulder(),browy=0)
if __name__=='__main__':
    P,parts,at=head(hero); dump('hero',parts,at)

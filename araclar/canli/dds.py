from PIL import Image; import sys
A='/tmp/kay/Project_0AD/binaries/data/mods/public/art/textures/skins/skeletal/'
L=['animal_wolf_grey.png','animal_wolf.png','animal_wolf_white.png','animal_boar_01.png','animal_crocodile.png','mastiff_new.png','animal_chicken.dds','animal_chicken_b.dds','animal_bear_brown.dds','animal_dragon.dds']
S=Image.new('RGB',(1500,600))
for i,f in enumerate(L):
    m=Image.open(A+f); print(f,m.size,m.mode); S.paste(m.convert('RGB').resize((300,300)),(i%5*300,i//5*300))
S.save('/tmp/y/dds.jpg')

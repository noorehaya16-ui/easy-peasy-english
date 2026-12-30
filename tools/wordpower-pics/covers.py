from cards import *
C={
'greetings':['man','woman_with_headscarf','waving_hand','speech_balloon'],
'daily':['man','boy','mantelpiece_clock','hot_beverage'],
'home':['old_man','old_woman','house_with_garden','couch_and_lamp'],
'food':['man_cook','woman_with_headscarf','curry_rice','pot_of_food'],
'shopping':['woman_with_headscarf','man','shopping_cart','shopping_bags'],
'office':['man_office_worker','woman_with_headscarf','office_building','laptop'],
'interview':['man_office_worker','man','speech_balloon','clipboard'],
'business':['man_office_worker','man_in_tuxedo','chart_increasing','handshake'],
'phone':['man','woman_with_headscarf','telephone_receiver','e_mail'],
'travel':['man','child','airplane','luggage'],
'health':['man_health_worker','boy','stethoscope','pill'],
'bank':['man_office_worker','man','bank','money_bag'],
'weather':['boy','girl','sun_behind_rain_cloud','umbrella'],
'feelings':['grinning_face','crying_face','red_heart','angry_face'],
'opinions':['man','woman_with_headscarf','thought_balloon','thumbs_up'],
'phrasal':['man_walking','man_running','right_arrow','light_bulb'],
'mistakes':['man_teacher','boy','cross_mark','check_mark_button'],
'ielts':['man_student','man_teacher','bar_chart','memo'],
}
T=[]
for i,(k,(a,b,c,d)) in enumerate(C.items()):
    im=Image.new('RGB',(1280,640),BG[i%6])
    dr=ImageDraw.Draw(im);dr.ellipse((-80,470,1360,900),fill='#ffffff')
    for s,x,y,z in((c,640,190,300),(d,650,470,250),(a,250,350,460),(b,1030,350,460)):
        if s in('man','boy','girl','child','old_man','old_woman'): z=350;y=370
        t=Image.open(S+A[s]).convert('RGBA').resize((z,z),Image.LANCZOS);im.paste(t,(x-z//2,y-z//2),t)
    im=im.resize((640,320),Image.LANCZOS);im.save(f'out/pack-{k}.webp',quality=84,method=6);T.append((k,im))
sheet([(k,t) for k,t in T],'sh-covers.png',6)

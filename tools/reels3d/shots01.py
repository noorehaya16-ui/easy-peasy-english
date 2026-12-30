"""Reel 1, I Am Agree. Shot: start, end, place, [actor: picture, scale, x of its middle, y of its top, from, to, talks from-to, x moves to at time]"""
DUR=22
SHOTS=[(0,3.05,'office',[dict(n='109',s=.62,x=560,y=975,talk=(0,1.65),slide=(1.7,265)),dict(n='169',s=.60,x=700,y=985,t0=1.75,talk=(1.8,2.95))]),
(3.05,8.85,'roof',[dict(n='180',s=.665,x=540,y=975,talk=(3.2,8.7))]),
(8.85,11.65,'class',[dict(n='165',s=.70,x=520,y=975,talk=(9,11.5))]),
(11.65,16.95,'garden',[dict(n='168',s=.605,x=540,y=975,talk=(11.8,14.0),t1=14.1),dict(n='193',s=.60,x=530,y=1000,t0=14.1,talk=(14.2,16.8))]),
(16.95,22,'dhaba',[dict(n='109',s=.50,x=860,y=1090,t0=17.35),dict(n='163',s=.595,x=430,y=1025,talk=(17.1,21.6))])]
TINT={'office':(1,1,1),'roof':(.93,.95,1.04),'class':(1,1,.99),'garden':(1.0,1.02,.99),'dhaba':(.95,.98,1.03)} # blue, green, red

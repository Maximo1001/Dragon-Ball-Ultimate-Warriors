# Vuelve a trocear las hojas con LOS MISMOS parámetros de la sesión anterior (misma numeración que el proyecto)
import sys; sys.path.insert(0,'/home/claude/w')
from export_sheet import export
from PIL import Image
I='/home/claude/w/in/'; S='/home/claude/w/slice/'
which=sys.argv[1:] or ['god','blue','kaioken','ui','beast','krillin','moro','bfreezer','gg','ue']
k=1292/757; v=[(0,0,757,70),(0,1325,757,1500),(0,0,40,1500),(740,0,757,1500),(200,107,229,142),(200,144,229,179),(43,318,73,350),(43,386,73,420),(43,610,73,643),(43,1098,73,1133),(43,1193,73,1228),(610,364,688,414),(542,805,604,894),(547,1086,627,1146),(555,1028,612,1064),(43,1193,73,1228)]
J={
 'god':(I+'Sprites_Goku_SSJ_God/super_saiyan_god_goku_ulsw_sprite_sheet_by_nacl7861_dert7dw.png',(255,255,255),8,[[0,0,1062,100],[735,415,1015,800],[835,100,1035,245],[0,2000,1062,2180]],3),
 'blue':(I+'Sprites_Goku_SSJ_Blue/Sprites Goku SSJ Blue.png',(24,50,57),12,[[0,0,1006,150],[0,2050,1006,2338],[0,150,40,2050]],3),
 'kaioken':(I+'Sprite_Sheet_Goku_Kaioken/Sprite Sheet Goku Kaioken.jpg',(56,55,61),18,[[0,0,828,72],[0,1150,828,1291],[578,92,700,170],[0,0,34,1291],[794,0,828,1291]],1),
 'ui':(S+'ui_sheet.png',(101,101,129),10,[],3),
 'beast':(I+'Sprites_Gohan_Bestia/beast_gohan_sprite_sheet_ulsw_v_2_dbssh__by_dryy7_df886ak.png',(51,61,91),14,[[0,0,1034,92],[0,1960,1034,2157],[1000,0,1034,2157]],3),
 'krillin':(I+'Sprite_Sheet_Krillin/Sprite Sheet Krillin.png',(101,101,129),10,[[0,0,1155,92],[0,0,50,1847]],1),
 'moro':(I+'Sprite_Sheet_Moro/Sprite Sheet Moro.png',(255,255,255),8,[],1),
 'bfreezer':(I+'Sprite_Sheet_Black_Freezer/Sprite Sheet Black Freezer.png',(101,101,129),10,[],1),
 'gg':(I+'Sprites_Gogeta/Sprites Gogeta.png',(255,255,255),8,[[int(a*k),int(b*k),int(c*k),int(d*k)] for a,b,c,d in v],3),
 'ue':(I+'Sprites_Vegeta_Ultra_Ego/Sprites Vegeta Ultra Ego.png',(255,255,255),8,[[0,0,1076,95],[0,0,46,1796],[531,200,830,432],[576,745,985,902],[734,1270,1076,1422],[870,185,1076,330],[0,1595,1076,1796]],3),
}
for w in which:
    if w=='ui': Image.open(I+'Sprite_Sheet_Goku_Ultra_Instinto/Sprite Sheet Goku Ultra Instinto.png').convert('RGB').save(S+'ui_sheet.png')
    p,bg,tol,ex,mg=J[w]; print(w, export(p,bg,tol,S+w,ex,mg,6,8))

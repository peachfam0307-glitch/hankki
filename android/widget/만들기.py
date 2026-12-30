# 위젯 화면 세 장을 만든다(본 위젯 · 고르는 창 미리보기 · 적기 창) — 머리 부분이 같아서 한 곳에서 찍는다
import sys
A='<?xml version="1.0" encoding="utf-8"?>\n'
NS='xmlns:android="http://schemas.android.com/apk/res/android"'
def 단추(i,t): return f'<TextView android:id="@+id/{i}" android:layout_width="wrap_content" android:layout_height="36dp" android:layout_marginStart="6dp" android:background="@drawable/w_pill" android:gravity="center" android:paddingStart="12dp" android:paddingEnd="12dp" android:text="{t}" android:textColor="@color/w_main" android:textSize="14sp" android:textStyle="bold" />'
def 판(가운데,제목='장보기'): return A+f'''<LinearLayout {NS} android:id="@android:id/background" android:layout_width="match_parent" android:layout_height="match_parent" android:background="@drawable/w_card" android:orientation="vertical" android:paddingStart="14dp" android:paddingTop="12dp" android:paddingEnd="14dp" android:paddingBottom="8dp">
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:gravity="center_vertical" android:orientation="horizontal">
        <TextView android:id="@+id/w_title" android:layout_width="0dp" android:layout_height="40dp" android:layout_weight="1" android:gravity="center_vertical" android:maxLines="1" android:text="{제목}" android:textColor="@color/w_text" android:textSize="19sp" android:textStyle="bold" />
        {단추("w_cost","쓴 돈")}
        {단추("w_add","더 적기")}
    </LinearLayout>
{가운데}
</LinearLayout>
'''
빈='<TextView android:id="@+id/w_empty" android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1" android:gravity="center" android:text="살 것이 없어요\\n한끼에서 재료를 담아 보세요" android:textColor="@color/w_sub" android:textSize="15sp" />'
목록='    <ListView android:id="@+id/w_list" android:layout_width="match_parent" android:layout_height="0dp" android:layout_weight="1" android:divider="@null" android:listSelector="@android:color/transparent" />\n    '+빈
open('res/layout/widget_shopping.xml','w').write(판(목록))
def 줄(n,on): return f'    <LinearLayout android:layout_width="match_parent" android:layout_height="40dp" android:gravity="center_vertical" android:orientation="horizontal"><ImageView android:layout_width="24dp" android:layout_height="24dp" android:src="@drawable/w_box_{on}" /><TextView android:layout_width="0dp" android:layout_height="wrap_content" android:layout_weight="1" android:layout_marginStart="11dp" android:text="{n}" android:textColor="@color/w_text" android:textSize="17sp" /></LinearLayout>'
open('res/layout/widget_preview.xml','w').write(판('\n'.join([줄('두부','off'),줄('대파','off'),줄('애호박','off'),줄('감자','on')]),'장보기 3'))
def 칸(i,h,t): return f'<EditText android:id="@+id/{i}" android:layout_width="match_parent" android:layout_height="52dp" android:layout_marginTop="10dp" android:hint="{h}" android:inputType="{t}" android:maxLength="40" android:imeOptions="actionDone" android:textColor="@color/w_text" android:textColorHint="@color/w_sub" android:textSize="18sp" />'
def 고(i,t): return f'<Button android:id="@+id/{i}" style="?android:attr/borderlessButtonStyle" android:layout_width="0dp" android:layout_height="44dp" android:layout_weight="1" android:layout_marginEnd="8dp" android:background="@drawable/w_kind" android:text="{t}" android:textColor="@color/w_kind_text" android:textSize="16sp" />'
open('res/layout/widget_input.xml','w').write(A+f'''<LinearLayout {NS} android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="vertical" android:padding="20dp">
    <TextView android:id="@+id/i_title" android:layout_width="match_parent" android:layout_height="wrap_content" android:textColor="@color/w_text" android:textSize="20sp" android:textStyle="bold" />
    <LinearLayout android:id="@+id/i_kinds" android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="14dp" android:orientation="horizontal">{고("i_out","외식·배달")}{고("i_shop","장보기")}</LinearLayout>
    {칸("i_won","금액","number")}
    {칸("i_text","두부","text")}
    <LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:layout_marginTop="16dp" android:orientation="horizontal">
        <Button android:id="@+id/i_cancel" style="?android:attr/borderlessButtonStyle" android:layout_width="0dp" android:layout_height="48dp" android:layout_weight="1" android:layout_marginEnd="8dp" android:background="@drawable/w_pill" android:text="닫기" android:textColor="@color/w_main" android:textSize="17sp" />
        <Button android:id="@+id/i_save" style="?android:attr/borderlessButtonStyle" android:layout_width="0dp" android:layout_height="48dp" android:layout_weight="1" android:background="@drawable/w_main_pill" android:text="적기" android:textColor="#FFFFFF" android:textSize="17sp" />
    </LinearLayout>
</LinearLayout>
''')

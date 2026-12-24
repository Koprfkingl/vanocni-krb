# Vánoční krb 🎄

Hořící krb na televizi na celý Štědrý den: praskání ohně, rozsvícený stromeček, sníh za oknem a tiché koledy.
Když je čas, rodič v mobilu klepne na tajný zvoneček. Na televizi zazvoní a pod stromečkem se objeví dárky.

**Spustit:** https://koprfkingl.github.io/vanocni-krb/

![Vánoční krb](still.jpg)

## Jak na to

1. Otevřete stránku na televizi nebo počítači a jednou klikněte, aby se zapnul zvuk.
2. Pohněte myší, zvolte **Propojit mobil** a naskenujte QR kód. Stačí jednou.
3. V mobilu klepněte na **Nainstalovat do mobilu**. Zvoneček pak najdete mezi aplikacemi a zůstane propojený.
4. Zvolte **Celá obrazovka** a vypněte uspávání displeje. Ovládání po chvíli samo zmizí.
5. Z mobilu pak můžete zazvonit hned nebo s odkladem, zvonění ztišit, zapnout koledy a schovat dárky.

## Jak to funguje

- Pokoj je 3D render uložený po vrstvách světla (oheň, stromeček, okolí, obloha). WebGL je skládá dohromady, a tak se světlo ohně mihotá po celém pokoji.
- Oheň je video z vlastní simulace hoření. Praskání, zvonek i koledy počítá prohlížeč přes Web Audio.
- Obloha za oknem se mění podle skutečného času.
- Stránka nemá vlastní server. Televize a mobil si posílají zprávy šifrované AES-GCM přes veřejné MQTT brokery HiveMQ a EMQX. Klíč je jen v QR kódu, takže bez něj nikdo nezazvoní.

## Spuštění u sebe

```sh
python3 -m http.server 8000
```

Potom otevřete http://localhost:8000. Šifrování vyžaduje HTTPS nebo `localhost`, takže pro mobil použijte verzi na GitHub Pages.

## Použitá díla

- Model pohovky [SheenWoodLeatherSofa](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/SheenWoodLeatherSofa), Darmstadt Graphics Group a Wayfair, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), upraveno
- Textury dřeva a cihel z příkladů [three.js](https://github.com/mrdoob/three.js)
- [MQTT.js](https://github.com/mqttjs/MQTT.js) a [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), licence MIT
- Koledy jsou lidové nebo volné melodie

# Blackout
Blackout is a lightweight <b>Windows</b> utility designed to help you focus on the task that matters. With Blackout, you can quickly darken all your secondary monitors, leaving only the one you want fully visible. Whether you're working, gaming, watching videos, or giving a presentation, Blackout makes it easy to eliminate distractions and concentrate on the screen that counts—all in a simple manner.

## Tray icon
The application starts and sticks at the Windows Tray. You can easily change the opacity, monitor to keep highlighted, turn on/off and quit the application from right clicking on the Blackout icon on the Tray.

![Image demonstrating the icon of Blackout and it's actions on the Tray](readme-images/readme-tray-image.png)

## Easily integrates with Stream Deck or your preferred Macro tool
You can easily configure your Stream Deck to turn the application on/off with a simple command like:

### Turn on

#### Default or last saved opacity
Using the command `on`
```bash
"<applicaton-path>/blackout.exe" on
```

#### Setting specific opacity
Values from 0-100.
```bash
"<applicaton-path>/blackout.exe" on 50
"<applicaton-path>/blackout.exe" on 70
"<applicaton-path>/blackout.exe" on 100
```

### Turn off
Using the command `off`
```bash
"<applicaton-path>/blackout.exe" off
```

## Starting with Windows
In order to make the app start with Windows and get easier to trigger, you can create a shortcut and add it to your <b>Windows Startup</b> folder.

1. Create a shortcut of the `blackout.exe` file and <b>copy</b> it;
2. Hit `Windows+R` on your keyboard or open the `Run` dialog box;
3. Type `shell:startup` into the field and press enter. Or you can manually open your folder on `C:\Users\<user>\AppData\Roaming\Microsoft\Windows\Start Menu\Programs\Startup`;
4. Paste the `blackout.exe` shortcut on the folder;
5. Finally, make sure it's <b>Enabled</b> on your <b>Startup apps</b> on the <b>Task Manager</b>.

## Contributing
This repo uses pnpm as a package manager, make sure you have it installed.

### Run
Starts the app on dev mode so you can test your changes
```bash
pnpm start
```

### Build
Will build the application and generate a `dist` folder with the binaries.
```bash
pnpm build
```
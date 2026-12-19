using System;
using System.IO;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyTitle("Appo Kigali Rush - PC Edition")]
[assembly: System.Reflection.AssemblyCompany("Appolinaire Bizi-P")]
[assembly: System.Reflection.AssemblyProduct("Appo Kigali Rush")]
[assembly: System.Reflection.AssemblyVersion("10.0.0.0")]

internal sealed class RushWindow : Form
{
    private readonly WebView2 game = new WebView2();
    private readonly bool test;
    private readonly string root = AppDomain.CurrentDomain.BaseDirectory;
    private Rectangle boundsBefore;
    private FormWindowState stateBefore;
    private bool fullscreen;
    private int exitCode;

    [STAThread]
    private static int Main(string[] args)
    {
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        var window = new RushWindow(args.Length == 1 && args[0] == "--check");
        Application.Run(window);
        return window.exitCode;
    }

    private RushWindow(bool check)
    {
        test = check;
        Icon = System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        Text = "Appo Kigali Rush 10  |  PC Edition";
        MinimumSize = new Size(900, 565);
        ClientSize = new Size(1280, 720);
        StartPosition = FormStartPosition.CenterScreen;
        WindowState = FormWindowState.Maximized;
        BackColor = Color.FromArgb(6, 14, 24);
        game.DefaultBackgroundColor = BackColor;
        game.Dock = DockStyle.Fill;
        Controls.Add(game);
        Shown += Start;
    }

    private void TraceResult(string text)
    {
        if (test) File.AppendAllText(Path.Combine(root, "..", "windows-check.log"), text + Environment.NewLine);
    }

    private async void Start(object sender, EventArgs args)
    {
        try
        {
            string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Appo Kigali Rush", "PC10", "Browser");
            var env = await CoreWebView2Environment.CreateAsync(null, dir);
            await game.EnsureCoreWebView2Async(env);
            var page = game.CoreWebView2;
            page.Settings.AreBrowserAcceleratorKeysEnabled = false;
            page.Settings.IsStatusBarEnabled = false;
            page.Settings.AreDefaultContextMenusEnabled = false;
            page.Settings.IsZoomControlEnabled = false;
            page.Settings.IsWebMessageEnabled = false;
            page.Settings.AreHostObjectsAllowed = false;
            page.NewWindowRequested += (s,e) => e.Handled = true;
            page.ContainsFullScreenElementChanged += (s,e) => SetFullScreen(page.ContainsFullScreenElement);
            string file = Path.Combine(root, "Game", "index.html");
            if (!File.Exists(file)) throw new FileNotFoundException("Keep the Game folder next to the program.");
            page.NavigationStarting += (s,e) => {
                Uri uri;
                if (!Uri.TryCreate(e.Uri,UriKind.Absolute,out uri) || !uri.IsFile ||
                    !String.Equals(Path.GetFullPath(uri.LocalPath),file,StringComparison.OrdinalIgnoreCase)) e.Cancel=true;
            };
            game.Source = new Uri(file);
            game.Focus();
            if (test)
            {
                TraceResult("Running WebView2 " + env.BrowserVersionString);
                for (int k = 0; k < 95; k++)
                {
                    await System.Threading.Tasks.Task.Delay(600);
                    string loaded = await page.ExecuteScriptAsync("!!(document.querySelector('#intro[hidden]') && document.querySelector('[data-act=play]') && window.RW && RW.cars.length===12)");
                    if (loaded == "true")
                    {
                        await page.ExecuteScriptAsync("document.querySelector('[data-act=play]').click()");
                        await System.Threading.Tasks.Task.Delay(1900);
                        string ok = await page.ExecuteScriptAsync("!!(document.querySelector('#drive') && document.getElementById('world').width>0)");
                        TraceResult("Offline home loaded. Entered driving mode = " + ok);
                        if (ok != "true") exitCode = 3;
                        Close(); return;
                    }
                }
                TraceResult(await page.ExecuteScriptAsync("document.body && document.body.innerText.slice(0,350)"));
                exitCode=2;
                Close();
            }
        }
        catch(Exception err)
        {
            TraceResult(err.ToString());
            if (!test) MessageBox.Show("Open Play.html in Edge or Chrome, or install Microsoft Edge WebView2 Runtime and try again.\n\n"+err.Message, Text);
            exitCode=1;
            Close();
        }
    }

    private void SetFullScreen(bool on)
    {
        if (on==fullscreen) return;
        fullscreen=on;
        if (on)
        {
            var screen=Screen.FromControl(this);
            stateBefore=WindowState;
            boundsBefore=WindowState==FormWindowState.Normal ? Bounds : RestoreBounds;
            WindowState=FormWindowState.Normal;
            FormBorderStyle=FormBorderStyle.None;
            Bounds=screen.Bounds;
        }
        else
        {
            FormBorderStyle=FormBorderStyle.Sizable;
            Bounds=boundsBefore;
            WindowState=stateBefore;
        }
    }
}

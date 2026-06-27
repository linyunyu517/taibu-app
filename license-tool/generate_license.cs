using System;
using System.IO;
using System.Text;
using System.Windows.Forms;
using System.Drawing;
using System.Security.Cryptography;

namespace TaiBuLicenseGen
{
    public class MainForm : Form
    {
        private TextBox txtFingerprint;
        private TextBox txtOutput;
        private Button btnGenerate;
        private Button btnCopy;
        private Button btnClear;
        private Label lblStatus;
        private string privateKeyPath;

        public MainForm()
        {
            privateKeyPath = Path.Combine(Application.StartupPath, "private_key.pem");
            if (!File.Exists(privateKeyPath))
            {
                privateKeyPath = Path.Combine(Application.StartupPath, "..", "private_key.pem");
            }

            InitializeComponents();
            CheckPrivateKey();
        }

        private void InitializeComponents()
        {
            this.Text = "太卜 AI · 激活码生成器";
            this.Size = new Size(620, 520);
            this.StartPosition = FormStartPosition.CenterScreen;
            this.FormBorderStyle = FormBorderStyle.FixedSingle;
            this.MaximizeBox = false;
            this.BackColor = Color.FromArgb(13, 4, 2);
            this.Font = new Font("Microsoft YaHei", 11);

            var lblTitle = new Label
            {
                Text = "太 卜  AI",
                Font = new Font("Microsoft YaHei", 22, FontStyle.Bold),
                ForeColor = Color.FromArgb(255, 215, 0),
                BackColor = Color.Transparent,
                TextAlign = ContentAlignment.MiddleCenter,
                Size = new Size(600, 50),
                Location = new Point(10, 20)
            };
            this.Controls.Add(lblTitle);

            var lblSub = new Label
            {
                Text = "激活码生成器",
                Font = new Font("Microsoft YaHei", 12),
                ForeColor = Color.FromArgb(200, 168, 130),
                BackColor = Color.Transparent,
                TextAlign = ContentAlignment.MiddleCenter,
                Size = new Size(600, 25),
                Location = new Point(10, 72)
            };
            this.Controls.Add(lblSub);

            var lblFp = new Label
            {
                Text = "设备指纹",
                Font = new Font("Microsoft YaHei", 11, FontStyle.Bold),
                ForeColor = Color.FromArgb(255, 215, 0),
                Location = new Point(30, 120),
                Size = new Size(560, 22)
            };
            this.Controls.Add(lblFp);

            txtFingerprint = new TextBox
            {
                Location = new Point(30, 148),
                Size = new Size(540, 32),
                Font = new Font("Consolas", 16),
                BackColor = Color.FromArgb(26, 10, 2),
                ForeColor = Color.FromArgb(212, 165, 116),
                BorderStyle = BorderStyle.FixedSingle,
                MaxLength = 16
            };
            this.Controls.Add(txtFingerprint);

            btnGenerate = new Button
            {
                Text = "生成激活码",
                Font = new Font("Microsoft YaHei", 13, FontStyle.Bold),
                ForeColor = Color.FromArgb(255, 215, 0),
                BackColor = Color.FromArgb(107, 15, 26),
                FlatStyle = FlatStyle.Flat,
                Location = new Point(30, 192),
                Size = new Size(540, 44),
                Cursor = Cursors.Hand
            };
            btnGenerate.Click += BtnGenerate_Click;
            this.Controls.Add(btnGenerate);

            var lblOut = new Label
            {
                Text = "激活码",
                Font = new Font("Microsoft YaHei", 11, FontStyle.Bold),
                ForeColor = Color.FromArgb(255, 215, 0),
                Location = new Point(30, 250),
                Size = new Size(560, 22)
            };
            this.Controls.Add(lblOut);

            txtOutput = new TextBox
            {
                Location = new Point(30, 278),
                Size = new Size(540, 70),
                Font = new Font("Consolas", 10),
                BackColor = Color.FromArgb(26, 10, 2),
                ForeColor = Color.FromArgb(255, 215, 0),
                BorderStyle = BorderStyle.FixedSingle,
                Multiline = true,
                ReadOnly = true,
                ScrollBars = ScrollBars.Vertical
            };
            this.Controls.Add(txtOutput);

            btnCopy = new Button
            {
                Text = "复制",
                Font = new Font("Microsoft YaHei", 11, FontStyle.Bold),
                ForeColor = Color.FromArgb(255, 215, 0),
                BackColor = Color.FromArgb(60, 15, 10),
                FlatStyle = FlatStyle.Flat,
                Location = new Point(30, 358),
                Size = new Size(120, 36),
                Cursor = Cursors.Hand,
                Enabled = false
            };
            btnCopy.Click += (s, e) =>
            {
                if (!string.IsNullOrEmpty(txtOutput.Text))
                {
                    Clipboard.SetText(txtOutput.Text.Trim());
                    lblStatus.Text = "OK";
                    lblStatus.ForeColor = Color.FromArgb(76, 175, 80);
                }
            };
            this.Controls.Add(btnCopy);

            lblStatus = new Label
            {
                Font = new Font("Microsoft YaHei", 10),
                ForeColor = Color.FromArgb(200, 168, 130),
                BackColor = Color.Transparent,
                Location = new Point(30, 408),
                Size = new Size(540, 22)
            };
            this.Controls.Add(lblStatus);
        }

        private void CheckPrivateKey()
        {
            if (File.Exists(privateKeyPath))
            {
                lblStatus.Text = "PRIVATE KEY READY";
                lblStatus.ForeColor = Color.FromArgb(76, 175, 80);
            }
            else
            {
                lblStatus.Text = "ERROR: private_key.pem not found";
                lblStatus.ForeColor = Color.FromArgb(244, 67, 54);
            }
        }

        private void BtnGenerate_Click(object sender, EventArgs e)
        {
            string fingerprint = txtFingerprint.Text.Trim().ToUpper();

            if (fingerprint.Length != 16)
            {
                lblStatus.Text = "ERROR: must be 16 characters";
                lblStatus.ForeColor = Color.FromArgb(244, 67, 54);
                return;
            }
            foreach (char c in fingerprint)
            {
                if (!((c >= '0' && c <= '9') || (c >= 'A' && c <= 'F')))
                {
                    lblStatus.Text = "ERROR: only 0-9 A-F allowed";
                    lblStatus.ForeColor = Color.FromArgb(244, 67, 54);
                    return;
                }
            }

            if (!File.Exists(privateKeyPath))
            {
                lblStatus.Text = "ERROR: private_key.pem not found";
                lblStatus.ForeColor = Color.FromArgb(244, 67, 54);
                return;
            }

            try
            {
                string pemContent = File.ReadAllText(privateKeyPath);
                string base64 = ExtractPEMBody(pemContent);
                byte[] derBytes = Convert.FromBase64String(base64);

                using (var rsa = RSA.Create())
                {
                    rsa.ImportRSAPrivateKey(derBytes, out _);
                    byte[] data = Encoding.UTF8.GetBytes(fingerprint);
                    byte[] signature = rsa.SignData(data, HashAlgorithmName.SHA256, RSASignaturePadding.Pkcs1);
                    string activationCode = Convert.ToBase64String(signature);

                    txtOutput.Text = activationCode;

                    bool verified = rsa.VerifyData(data, signature, HashAlgorithmName.SHA256, RSASignaturePadding.Pkcs1);
                    if (verified)
                    {
                        lblStatus.Text = "OK - self verification passed";
                        lblStatus.ForeColor = Color.FromArgb(76, 175, 80);
                        btnCopy.Enabled = true;
                    }
                    else
                    {
                        lblStatus.Text = "WARNING: self verification failed";
                        lblStatus.ForeColor = Color.FromArgb(255, 152, 0);
                    }
                }
            }
            catch (Exception ex)
            {
                lblStatus.Text = "ERROR: " + ex.Message;
                lblStatus.ForeColor = Color.FromArgb(244, 67, 54);
            }
        }

        private string ExtractPEMBody(string pem)
        {
            var sb = new StringBuilder();
            string[] lines = pem.Split(new[] { '\r', '\n' }, StringSplitOptions.RemoveEmptyEntries);
            foreach (string line in lines)
            {
                if (!line.StartsWith("-----"))
                {
                    sb.Append(line.Trim());
                }
            }
            return sb.ToString();
        }
    }

    static class Program
    {
        [STAThread]
        static void Main()
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);
            Application.Run(new MainForm());
        }
    }
}

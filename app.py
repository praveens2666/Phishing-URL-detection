#importing required libraries

from flask import Flask, request, render_template, jsonify
from flask_cors import CORS
import numpy as np
import pandas as pd
from sklearn import metrics 
import warnings
import pickle
import traceback
warnings.filterwarnings('ignore')
from feature import FeatureExtraction
from urllib.parse import urlparse

file = open("pickle/model.pkl","rb")
gbc = pickle.load(file)
file.close()


app = Flask(__name__)
CORS(app)  # Enable CORS for React frontend


# ── Original HTML route (kept for backward compatibility) ──
@app.route("/", methods=["GET", "POST"])
def index():
    if request.method == "POST":

        url = request.form["url"]
        obj = FeatureExtraction(url)
        x = np.array(obj.getFeaturesList()).reshape(1,31)  # Updated to 31 features

        y_pred =gbc.predict(x)[0]
        #1 is safe       
        #-1 is unsafe
        y_pro_phishing = gbc.predict_proba(x)[0,0]
        y_pro_non_phishing = gbc.predict_proba(x)[0,1]
        # if(y_pred ==1 ):
        pred = "It is {0:.2f} % safe to go ".format(y_pro_phishing*100)
        return render_template('index.html',xx =round(y_pro_non_phishing,2),url=url )
    return render_template("index.html", xx =-1)


# ── JSON API endpoint for React terminal frontend ──
@app.route("/api/check", methods=["POST"])
def api_check():
    try:
        data = request.get_json()
        if not data or "url" not in data:
            return jsonify({"status": "error", "message": "Missing 'url' field in request body"}), 400

        url = data["url"].strip()
        if not url:
            return jsonify({"status": "error", "message": "URL cannot be empty"}), 400

        # Add protocol if missing
        normalized_url = url
        if not normalized_url.startswith(("http://", "https://")):
            normalized_url = "http://" + normalized_url

        # Extract features using the ML pipeline
        obj = FeatureExtraction(normalized_url)
        features = obj.getFeaturesList()
        x = np.array(features).reshape(1, 31)

        # Predict
        y_pred = gbc.predict(x)[0]
        y_proba = gbc.predict_proba(x)[0]
        y_pro_phishing = float(y_proba[0])    # probability of phishing
        y_pro_safe = float(y_proba[1])        # probability of safe

        # Determine status
        # Model: 1 = safe, -1 = phishing
        if y_pred == 1:
            status = "safe"
            verdict = "URL APPEARS SAFE"
            risk_score = int((1 - y_pro_safe) * 100)
            confidence = int(y_pro_safe * 100)
        else:
            if y_pro_phishing >= 0.75:
                status = "phishing"
                verdict = "PHISHING DETECTED"
            else:
                status = "suspicious"
                verdict = "SUSPICIOUS URL"
            risk_score = int(y_pro_phishing * 100)
            confidence = int(y_pro_phishing * 100)

        # Parse URL details
        try:
            parsed = urlparse(normalized_url)
            hostname = parsed.netloc
            has_https = parsed.scheme == "https"
            dot_count = hostname.count(".")
            path_depth = len([p for p in parsed.path.split("/") if p])
            has_ip = bool(__import__('re').match(r'^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$', hostname))
        except:
            hostname = url
            has_https = "https" in url.lower()
            dot_count = url.count(".")
            path_depth = 0
            has_ip = False

        # Build indicators from features
        indicators = []
        feature_names = [
            "Index", "UsingIP", "LongURL", "ShortURL", "Symbol@", "Redirecting//",
            "PrefixSuffix-", "SubDomains", "HTTPS", "DomainRegLen", "Favicon",
            "NonStdPort", "HTTPSDomainURL", "RequestURL", "AnchorURL",
            "LinksInScriptTags", "ServerFormHandler", "InfoEmail", "AbnormalURL",
            "WebsiteForwarding", "StatusBarCust", "DisableRightClick",
            "UsingPopupWindow", "IframeRedirection", "AgeOfDomain", "DNSRecording",
            "WebsiteTraffic", "PageRank", "GoogleIndex", "LinksPointingToPage",
            "StatsReport"
        ]

        # Add key indicators (skip index at 0)
        indicator_map = {
            1: ("UsingIP", "IP address used", "Domain name used"),
            3: ("ShortURL", "URL shortener detected", "No URL shortener"),
            4: ("Symbol@", "@ symbol found (redirect risk)", "No @ symbol"),
            7: ("SubDomains", "Excessive subdomains", "Normal subdomain count"),
            8: ("HTTPS", "No HTTPS encryption", "HTTPS encryption present"),
            9: ("DomainRegLen", "Short domain registration", "Adequate domain registration"),
            24: ("AgeOfDomain", "Young/new domain", "Established domain"),
            25: ("DNSRecording", "No DNS records found", "DNS records present"),
        }

        for idx, (name, bad_text, good_text) in indicator_map.items():
            if idx < len(features):
                val = features[idx]
                if val == -1:
                    indicators.append({"type": "warning", "text": bad_text})
                elif val == 1:
                    indicators.append({"type": "safe", "text": good_text})

        return jsonify({
            "status": status,
            "verdict": verdict,
            "url": normalized_url,
            "riskScore": min(risk_score, 100),
            "confidence": min(confidence, 100),
            "details": {
                "urlLength": len(normalized_url),
                "protocol": "HTTPS" if has_https else "HTTP",
                "hostname": hostname,
                "dotCount": dot_count,
                "pathDepth": path_depth,
                "hasIP": has_ip,
                "hasSubdomains": dot_count > 2,
                "hasSuspiciousTLD": False,
                "suspiciousKeywords": 0,
                "mlModel": "GradientBoosting",
                "featuresExtracted": len(features),
            },
            "indicators": indicators
        })

    except Exception as e:
        traceback.print_exc()
        return jsonify({
            "status": "error",
            "message": f"Analysis failed: {str(e)}",
            "url": data.get("url", "") if data else ""
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
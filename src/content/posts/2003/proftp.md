---
title: "ProFTP"
description: "I removed the unwieldly wu-ftp stuff from the server today wieldiness is proportional to my own knowledge and replaced it with the ever promising P"
date: 2003-02-18T00:00:00.000Z
author: "SQUARISM"
draft: false
archived: true
tags: ["blog"]
kind: fix
excerpt: "Swapping wu-ftp for ProFTP to avoid slow DNS lookups."
---

I removed the unwieldly wu-ftp stuff from the server today (wieldiness is proportional to my own knowledge) and replaced it with the ever promising [ProFTP](http://www.proftpd.net/) server. Of notability is its ability to avoid recursive DNS lookups which were slowing things down. If I see an attack, I'll just do a whois.

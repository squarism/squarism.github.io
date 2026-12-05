---
title: "Awk process shows up every night"
description: "We had a weird problem at work towards the end of a java development / identity management project turn up. The symptom was every night, an awk pro..."
date: 2008-10-08T00:00:00.000Z
author: "SQUARISM"
draft: false
tags: ["blog"]
kind: fix
excerpt: "A mystery story of when ps showed progname=\"\";???? from awk at night only."
---

We had a weird problem at work towards the end of a java development / identity management project turn up.  The symptom was every night, an awk process would show up with some weird program arguments in the process table.

It was similar to this:
```text
ps auxww|grep awk
 0 13076 12539 16 0 2456 264 pipe_w S ? 0:00 awk -v progname=/etc/cron.daily/logrotate progname {????? print progname ":\n"????? progname="";???? }???? { print; }
```

Of course, it wouldn't happen when logrotate would be forced to run, it would simply happen at night only.  So we had to wait a day, try something and wait again.  So after many tests and troubleshooting we figured out that it was related to file permissions.  This was a surprise.  Why would file permissions cause something to hang forever like this?  Permissions usually cause black/white problems like "cannot open file" or "horrific death exception".

I figured out why this happens and satisfied my inquisitiveness so that I could return to sanity.  It has to do with [run-parts](http://examples.oreilly.com/upt3/split/run-parts).  It has logic in it that detects executable files and runs awk.  You can see the "awk -v progname" string inside the if() statement eight lines from the bottom.

```bash
#!/bin/bash

# run-parts - concept taken from Debian

# keep going when something fails
set +e

if [ $# -lt 1 ]; then
        echo "Usage: run-parts <dir>"
        exit 1
fi

if [ ! -d $1 ]; then
        echo "Not a directory: $1"
        exit 1
fi

# Ignore *~ and *, scripts
for i in $1/*[^~,] ; do
        [ -d $i ] && continue
        # Don't run *.{rpmsave,rpmorig,rpmnew,swp} scripts
        [ "${i%.rpmsave}" != "${i}" ] && continue
        [ "${i%.rpmorig}" != "${i}" ] && continue
        [ "${i%.rpmnew}" != "${i}" ] && continue
        [ "${i%.swp}" != "${i}" ] && continue
        [ "${i%,v}" != "${i}" ] && continue

        if [ -x $i ]; then
                $i 2>&1 | awk -v "progname=$i" \
                              'progname {
                                   print progname ":\n"
                                   progname="";
                               }
                               { print; }'
        fi
done

exit 0
```

...Mystery solved.

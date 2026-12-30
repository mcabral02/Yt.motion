#!/bin/bash
# the desert kit (ep08) + the Crab model; page inv01.html
cd /root/rick; python3 ep08/build.py && cat ep08.js inv01/crab.js inv01/look.js > inv01.js && sed 's/ep08.js/inv01.js/' ep08/ep08.html > inv01.html

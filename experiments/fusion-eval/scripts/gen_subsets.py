import itertools,sys
order=["doubao","wanxiang","rime-frost","rime-ice","qingjian","libime","sogou","xunfei","qqpinyin","baidu","wetype"]
engines=sys.argv[1].split(",")
eng=[e for e in order if e in engines]
for k in range(1,len(eng)+1):
    for c in itertools.combinations(eng,k): print(",".join(c))

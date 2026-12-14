---
slug: ai-feng-xian-zhi-li
title: AI 风险与治理
description: 并读教师评分、福利资格审查和人脸检索案例，追踪误判由谁承担，比较模型评估、机构审计和个人申诉分别能纠正哪一步。
tags:
  - 科技
  - 社会
  - AI治理
  - 算法审计
domain: 科技
domains:
  - 科技
  - 社会
mode: comparison
entry: 申请被系统判为高风险，窗口人员只能看到一个分数。申请人要去哪里纠错，经办人凭什么改判，机构又怎样知道同类错误已经发生过多少次？
related:
  - ai-bian-ge
  - zhi-du-quan-li
  - gong-ping-zheng-yi
  - zheng-ju-pan-duan
date: '2026-12-01'
books:
  - title: 算法霸权
    author: 凯西·奥尼尔
    slug: suan-fa-ba-quan
    path: books/科技媒介/平台算法/凯西·奥尼尔-算法霸权.md
    status: in_library
    reading: start
    role: 从一项受争议的评分往回查
    reason: 教师考评把分数接到去留决定上，当事人却很难查清低分依据，适合先辨认谁掌握解释权。
  - title: 人机对齐
    author: 布莱恩·克里斯汀
    slug: ren-ji-dui-qi
    path: books/科技媒介/AI变革/布莱恩·克里斯汀-人机对齐.md
    status: in_library
    reading: compare
    role: 模型学到了哪种代理目标
    reason: 从标签、训练反馈与目标偏移解释系统为何忠实追求某个分数，却持续偏离使用者真正关心的结果。
  - title: 自动不平等
    author: 弗吉尼娅·尤班克斯
    originalTitle: 'Automating Inequality: How High-Tech Tools Profile, Police, and Punish the Poor'
    status: in_library
    slug: zi-dong-bu-ping-deng
    path: books/社会公共/技术社会/弗吉尼娅·尤班克斯-自动不平等.md
    reading: next
    role: 福利行政与举证负担
    reason: 印第安纳州的福利申请案例让人看到，一份材料未被系统认领，怎样变成申请人“不配合”的记录。
  - title: Fairness and Machine Learning
    author: Solon Barocas,Moritz Hardt,Arvind Narayanan
    originalTitle: 'Fairness and Machine Learning: Limitations and Opportunities'
    status: in_library
    slug: fairness-and-machine-learning
    path: "books/科技媒介/AI变革/Solon Barocas,Moritz Hardt,Arvind Narayanan-Fairness and Machine Learning.md"
    reading: reference
    role: 误报、漏报与公平标准
    reason: 按需读分类和公平指标部分，比较统一阈值、不同群体的错误率以及这些选择给当事人带来的后果。
  - title: 你的脸属于我们
    author: 卡希米尔·希尔
    slug: ni-de-lian-shu-yu-wo-men
    path: books/社会公共/技术社会/卡希米尔·希尔-你的脸属于我们.md
    status: in_library
    reading: optional
    role: 人脸检索的授权与用途
    reason: 沿 Clearview AI 的照片来源、检索服务和执法使用追踪责任，说明即使一次匹配准确，采集与使用权限仍须分别交代。
---
# AI 风险与治理

把算法风险只谈成遥远的科幻危机，反而容易忽略眼前每天都在发生的治理问题：当系统给出一个高风险分数或自动驳回申请，错拒合格申请人与错批不合格申请人的代价分别落在谁身上？当事人找谁申诉、机构又凭什么发现系统性偏差？

## 评分的后果、行政流程与代理目标偏移

起读选《算法霸权》，先看凯西·奥尼尔追踪的教师考评与信贷评分：当一个不透明的分数直接挂钩解雇或放贷决定，当事人却拿不到低分依据时，问题首先落在谁掌握解释权与追责权。

接着把《自动不平等》和《人机对齐》并排读。Virginia Eubanks 在印第安纳州的福利申请调查里写清了行政流程自动化的现实代价——一份已经寄出的证明未被系统认领，很快就被标记为申请人“不配合”，举证与等待期间的生计负担全落到弱势申请者头上；而书中另一处关于儿童福利的预测评分，则涉及风险模型本身的偏差，两类错误要找的责任环节并不相同。把镜头转回技术侧，《人机对齐》解释模型如何在训练标签与奖励反馈下忠实地优化某个代理指标，却系统性偏离机构原本想达成的公共目标。

## 公平指标、内部审计与个人拒绝权

讨论“算法公不公平”遇到概念打架时，可随时查阅《Fairness and Machine Learning》的分类与公平指标章节，把统一阈值、假阳性率与假阴性率在不同群体间的取舍算清楚。想再追一层采集与用途授权问题，可以选读《你的脸属于我们》——即便人脸检索准确命中，照片如何抓取、谁有权调用依然要单独交代。

把治理落回可复查的操作步骤，关键在于为每一次争议决定留下完整审计链：保存当时的输入材料、模型版本与判定理由，定期抽查同类申请的错误率，并赋予人工复核者调取原件与撤销决定的实际权限。在中国现行法律语境下，2021 年施行的《个人信息保护法》第二十四条也明确规定，通过自动化决策作出对个人权益有重大影响的决定时，个人有权要求说明，并有权拒绝仅通过自动化决策作出决定。

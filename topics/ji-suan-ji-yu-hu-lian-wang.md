---
slug: ji-suan-ji-yu-hu-lian-wang
title: 从一条消息理解计算机与互联网
description: 跟随一条文字消息经过字符编码、程序内存、网络传输和服务端存储，分清字节已收到、消息已保存与收件人已读这几种状态。
tags:
  - 科技
  - 计算机
  - 互联网
  - 分布式系统
domain: 科技
domains:
  - 科技
mode: path
entry: 给朋友发出一个“好”，屏幕先显示发送中，过了一会儿才显示送达。这个字在本机是什么，网络搬运的是什么，最后又是谁告诉我消息到了？
related:
  - wu-zhi-ji-shu
  - ping-tai-suan-fa-zhu-yi-li
date: '2026-12-01'
books:
  - title: 网络是怎样连接的
    author: 户根勤
    originalTitle: ネットワークはなぜつながるのか
    status: in_library
    slug: wang-luo-shi-zen-yang-lian-jie-de
    path: books/科技媒介/信息网络/户根勤-网络是怎样连接的.md
    reading: start
    role: 从客户端跟到服务器
    reason: 跟随书中浏览器请求的行程，看应用怎样找到目的地，数据怎样经过协议栈、网卡和路由器到达另一台机器。
  - title: 编码：隐匿在计算机软硬件背后的语言
    author: 查尔斯·佩措尔德
    originalTitle: 'Code: The Hidden Language of Computer Hardware and Software'
    status: in_library
    slug: bian-ma
    path: books/科技媒介/信息网络/查尔斯·佩措尔德-编码.md
    reading: next
    role: 字符怎样成为可存取的位
    reason: 选读编码、逻辑和存储部分，解释屏幕上一个可辨认的字符怎样表示为机器可复制、比较与传输的数据。
  - title: 操作系统导论
    author: Remzi H. Arpaci-Dusseau,Andrea C. Arpaci-Dusseau
    originalTitle: 'Operating Systems: Three Easy Pieces'
    status: in_library
    slug: cao-zuo-xi-tong-dao-lun
    path: "books/科技媒介/信息网络/Remzi H. Arpaci-Dusseau,Andrea C. Arpaci-Dusseau-操作系统导论.md"
    reading: reference
    role: 进程、内存与持久化
    reason: 遇到“程序退出后草稿还在不在”时查进程、地址空间与文件章节，分清暂存在内存与写入持久存储。
  - title: 数据密集型应用系统设计
    author: 马丁·克莱普曼
    originalTitle: Designing Data-Intensive Applications
    status: in_library
    slug: shu-ju-mi-ji-xing-ying-yong-xi-tong-she-ji
    path: books/科技媒介/信息网络/马丁·克莱普曼-数据密集型应用系统设计.md
    reading: optional
    role: 服务端确认、重试与重复
    reason: 选读第一版第十二章的端到端论证，从“消息已写入，回执却丢了”理解应用为何需要标识一次操作。
---
# 从一条消息理解计算机与互联网

给朋友发出一个“好”字，看似瞬间完成，背后其实穿过了字符编码、本机进程、网络转发与服务端持久化四层协作。抓紧这一个字从按下发送到显示“已送达”的全程，计算机与互联网的骨架就能连成一条清晰的线。

## 一个“好”字怎样变成字节并穿过网络

在计算机内部，“好”对应的 Unicode 码点是 `U+597D`，按 UTF-8 编码拆成三个字节 `E5 A5 BD`；屏幕上呈现的笔画形状则由字体决定。读《编码：隐匿在计算机软硬件背后的语言》的编码、逻辑门与存储章节，能看清字符怎样被表示成机器可以复制、比较和存取的二进制位。

起读建议直接从《网络是怎样连接的》出发，跟着浏览器请求走完一次从客户端到服务器的完整行程：应用程序把字节交给传输层连接（例如 TCP），操作系统协议栈加上地址与校验信息，经由网卡与沿途路由器按目的地址一跳跳转发到远端服务器，最后才交到服务端程序手里决定如何保存。第一次阅读只需要把这趟行程走通；遇到“程序关掉后未发出的草稿为什么还在或不见了”这类疑问时，再回查《操作系统导论》的进程、地址空间与持久化文件章节。

## 如果服务器存好了，手机却恰好断网呢？

把日常情景只改一个条件，就能看见分布式系统真正的难题：**服务器已经把“好”字写进数据库，发件人的手机却恰好在此时断网，没收到回执。**

此时手机屏幕继续显示“发送中”完全合情合理；可一旦网络恢复，应用如果盲目重发，朋友的对话框里就可能出现两条一模一样的“好”。选读《数据密集型应用系统设计》（第一版）第十二章的端到端论证，就能明白为什么聊天应用必须给每条消息分配唯一 ID 并做重复检查，也能彻底分清四个不同的确认层级：传输层收到字节、服务端落盘保存、对方设备拉取成功、以及收件人点开阅读。界面上那个小小的“已送达”究竟代表哪一步，归根结底取决于应用层自己的约定。

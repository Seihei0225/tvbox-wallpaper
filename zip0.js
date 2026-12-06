// ZIP0 聚合搜索爬虫（drpy 规则，配合 drpy2.min.js 使用）
// 数据源：ZIP0 官方公开接口，无需登录
//   搜索：GET https://zip0.com/api/videos/search?query=关键词&page=页码&limit=30
//   正在热播：GET https://zip0.com/api/danmaku-rooms
//   分类：GET https://zip0.com/category/<movie|tv|variety|short|documentary|sports>?page=
//   详情：watch 页 SSR 内嵌了完整选集，每集都是直链 m3u8
//        例 https://zip0.com/watch?source=dyttzy&id=20934&episode=1
// 注意：搜索结果里的 source+id 是 ZIP0 聚合的 10 个采集站的编号，
// 详情页以 watch 页内嵌的选集为准，搜到的标题与详情页标题已实测一致。
var rule = {
    title: 'ZIP0┃聚合',
    host: 'https://zip0.com',
    homeUrl: 'https://zip0.com/api/danmaku-rooms',
    url: 'https://zip0.com/category/fyclass?page=fypage',
    searchUrl: 'https://zip0.com/api/videos/search?query=**&page=fypage&limit=30',
    searchable: 2,
    quickSearch: 0,
    filterable: 0,
    headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36',
        'Accept': 'application/json,text/html',
        'Referer': 'https://zip0.com/'
    },
    class_name: '电影&电视剧&综艺&短剧&纪录片&体育',
    class_url: 'movie&tv&variety&short&documentary&sports',
    // 正在热播：danmaku-rooms 返回 {rooms:[{title,image,subtitle,href,kind}]}
    推荐: 'json:rooms;title;image;subtitle;href;kind',
    // 分类页是 SSR HTML，每条是 <article class="video-card">
    一级: '.video-card;.video-card__title&&Text;img&&src;.video-card__meta&&Text;a&&href;.video-card__remarks&&Text',
    // 详情：input 是 watch 地址（推荐/分类给的是相对地址，搜索给的是绝对地址）
    二级: $js.toString(() => {
        let watchUrl = input.indexOf('http') === 0 ? input : 'https://zip0.com' + input;
        let html = fetch(watchUrl, fetch_params);
        let title = '';
        let tm = html.match(/<title>([^<]+?) 第 \d+ 集在线播放/);
        if (tm) title = tm[1];
        let img = '';
        let im = html.match(/<meta property="og:image" content="([^"]+)"/);
        if (im) img = im[1];
        let desc = '';
        let dm = html.match(/<meta name="description" content="([^"]+)"/);
        if (dm) desc = dm[1];
        let eps = [];
        let seen = {};
        let re = /\{name:"([^"]+)",url:"(https?:\/\/[^"]+\.m3u8[^"]*)"\}/g;
        let em;
        while ((em = re.exec(html)) !== null) {
            if (!seen[em[1]]) {
                seen[em[1]] = 1;
                eps.push(em[1] + '$' + em[2]);
            }
        }
        VOD = {
            vod_id: watchUrl,
            vod_name: title,
            vod_pic: img,
            vod_content: desc,
            vod_play_from: 'ZIP0',
            vod_play_url: eps.join('#')
        };
    }),
    // 搜索：data 里的 url 就是 watch 地址；搜索接口不返回海报，vod_pic 留空，详情页会补
    搜索: 'json:data;title;;remarks;url;category',
};

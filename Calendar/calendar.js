let calendar;
document.addEventListener( 'DOMContentLoaded', () => {
  const calendarEl = document.getElementById( 'calendar' );
  const tooltipEl = document.getElementById('tooltip');
  calendar = new FullCalendar.Calendar( calendarEl, {
    initialView: 'dayGridMonth',
  locale: 'local',
  timeZone: 'local',
  eventDisplay: 'block',
  displayEventTime: false,
  selectable: true,
  select: arg => {
    initEditModal( arg );
  },
  eventClick: arg => {
    console.log( arg );
    initEditModal( arg );
  },
  
  eventMouseEnter: function(info) {
    const startDate = info.event.startStr.split('T')[0];
    const endDate = info.event.endStr.split('T')[0];
    tooltipEl.innerHTML = `
      <strong>プロジェクト名:</strong> ${info.event.title} <br>
      <strong>開始日:</strong> ${startDate} <br>
      <strong>終了日:</strong> ${endDate} <br>
      <strong>顧客名:</strong> ${info.event.extendedProps.client} <br>
    `;
    tooltipEl.style.display = 'block';
    tooltipEl.style.left = info.jsEvent.pageX + 'px';
    tooltipEl.style.top = info.jsEvent.pageY + 'px';
  },
  eventMouseLeave: function() {
    tooltipEl.style.display = 'none';
  }
  } );
  
  
  calendar.render();
} );

const initEditModal = data  => {
    removeAlreadyModal();
    const defModal = document.getElementById( 'modal-template' );
    const modal = defModal.cloneNode( true );
    modal.id = 'modal';

    setupModalPosition( modal, data.jsEvent );
    document.body.appendChild( modal );
  if ( data.event === undefined ) {
    document.querySelector( '#modal .delete' ).remove();
    document.querySelector( '#modal .plan' ).remove();
    document.querySelector( '#modal .chat' ).remove();
  }
  
  setupModalData( modal, data );

    registerEditModalEvent( modal, data );
};

const setupModalPosition = ( modal, e ) => {
  modal.style.display = 'flex';
  modal.style.position = 'absolute';
  modal.style.zIndex = 9999;

  const position = calcModalPosition( e );
  modal.style.left = `${position.x}px`;
  modal.style.top = `${position.y}px`;
};

const calcModalPosition = e => {
    const windowWidth = window.outerWidth;

    const y = e.pageY + 16;
    let x = e.pageX;

    if ( e.pageX <= 125 ) {
        x = e.pageX;
    } else if (  e.pageX > 125 && windowWidth - e.pageX > 125 ) {
        x = e.pageX - 125;
    } else if ( windowWidth - e.pageX <= 125 ) {
        x = e.pageX - 250;
    }

    return {
        x: x,
        y: y
    };
};

const removeAlreadyModal = () => {
    const modal = document.getElementById( 'modal' );
    if ( modal ) {
        modal.remove();
    }
};

// モーダル登録処理
const registerEditModalEvent = ( modal, arg ) => {
    const start = modal.querySelector( '#start' );
    const end = modal.querySelector( '#end' );
  const title = modal.querySelector( '#title' );
    const color = modal.querySelector( '#color' );
  const client = modal.querySelector('#client');
  
    // 保存
    const saveButton = modal.querySelector( '#save' );
    if ( saveButton ) {
        saveButton.addEventListener( 'click', e => {
            e.preventDefault();
      
      
      if ( arg.event !== undefined ) {
        // 変更時
        const endStrings = end.value && start.value !== end.value ? end.value.split( '-' ) : start.value.split( '-' );
        const endDate = new Date( endStrings[0], parseInt( endStrings[1] ) - 1, endStrings[2], 23, 59, 59 );

        arg.event.setStart( start.value );
        arg.event.setEnd( endDate );
        arg.event.setProp( 'title', title.value );
        arg.event.setProp( 'backgroundColor', color.value );
        arg.event.setExtendedProp( 'client', client.value );
      } else {
        // 新規作成時
        const endStrings = end.value && start.value !== end.value ? end.value.split( '-' ) : start.value.split( '-' );
        const endDate = new Date( endStrings[0], parseInt( endStrings[1] ) - 1, endStrings[2], 23, 59, 59 );  
        calendar.addEvent( {
          start: start.value,
          end: endDate,
          title: title.value,
          backgroundColor: color.value,
          extendedProps: {
            client: client.value
        }
        } );
      }

            calendar.unselect();
            modal.remove();
        } );
    }

    // キャンセル
    const cancelButton = modal.querySelector( '#cancel' );
    cancelButton.addEventListener( 'click', e => {
        e.preventDefault();

        calendar.unselect();
        modal.remove();
    } );

    // 削除
    const deleteButton = modal.querySelector( '#delete' );
    if ( deleteButton ) {

        deleteButton.addEventListener( 'click', e => {
            e.preventDefault();
            arg.event.remove();
            calendar.unselect();
            modal.remove();
        } );
    }

    //ページ遷移
    const gantt_move = modal.querySelector( '#plan' );
    if (gantt_move){
      gantt_move.addEventListener('click', function(e) {
        e.preventDefault(); // デフォルトのリンク動作をキャンセル
        window.location.href = '../GanttChart/index.html'; // 遷移先のURLを設定
      });
    }

    const chat_move = modal.querySelector( '#chat' );
    if (chat_move){
      chat_move.addEventListener('click', function(e) {
        e.preventDefault(); // デフォルトのリンク動作をキャンセル
        window.location.href = '../Chat/chat.html'; // 遷移先のURLを設定
      });
    }

};

// モダールに既存イベントを設定
const setupModalData = ( modal, data ) => {
    const start = modal.querySelector( '#start' );
    const end = modal.querySelector( '#end' );
  const title = modal.querySelector( '#title' );
    const color = modal.querySelector( '#color' );
    const client = modal.querySelector( '#client' );
  
  console.log( data );
  if ( data.event !== undefined ) {
    start.value = /T/.test( data.event.startStr ) ? data.event.startStr.split( 'T' )[0] : data.event.startStr;
    end.value = /T/.test( data.event.endStr ) ? data.event.endStr.split( 'T' )[0] : data.event.endStr;
    title.value = data.event.title;
    color.value = data.event.backgroundColor;
    client.value = data.event.extendedProps.client;
  } else {
    start.value = data.startStr;
    
    const diffTime = Math.abs( data.end - data.start );
    const diffDays = Math.ceil( diffTime / ( 1000 * 60 * 60 * 24 ) );
    if ( 1 < diffDays ) {
    
      const endDate = data.end;
      endDate.setDate( endDate.getDate() - 1 );
      end.value = formatDate( endDate );
    }
  }
    
};

// DateObject to YYYY-MM-DD
function formatDate(date) {
    var d = new Date(date),
        month = '' + (d.getMonth() + 1),
        day = '' + d.getDate(),
        year = d.getFullYear();

    if (month.length < 2) 
        month = '0' + month;
    if (day.length < 2) 
        day = '0' + day;

    return [year, month, day].join('-');
}